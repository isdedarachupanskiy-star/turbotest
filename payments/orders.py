"""Server-side checkout core. Caller owns HTTP routing and the entitlement adapter."""
import hashlib
import hmac
import base64
from urllib.parse import urlencode
import re
import secrets
import sqlite3
import time
from decimal import Decimal


class Rejected(ValueError):
    pass


def require(condition):
    if not condition:
        raise Rejected("Request rejected")


def telegram_user(data, bot_token, now):
    require(bot_token and isinstance(data, dict))
    signature = data.get("hash")
    require(isinstance(signature, str) and re.fullmatch("[0-9a-f]{64}", signature))
    require(all(isinstance(v, (str, int)) and not isinstance(v, bool) for v in data.values()))
    require(set(data) <= {"id", "auth_date", "hash", "first_name", "last_name", "username", "photo_url"})
    require(all("\n" not in str(v) and "\r" not in str(v) for v in data.values()))
    fields = "\n".join(f"{k}={data[k]}" for k in sorted(data) if k != "hash")
    secret = hashlib.sha256(bot_token.encode()).digest()
    require(hmac.compare_digest(hmac.digest(secret, fields.encode(), "sha256").hex(), signature))
    require(0 <= now - int(data["auth_date"]) <= 300 and int(data["id"]) > 0)
    return str(data["id"])


class Orders:
    def __init__(self, db, grant_once, confirm_click_receipt, revoke_once=None):
        self.db = db
        self.grant_once = grant_once
        self.confirm_click_receipt = confirm_click_receipt
        self.revoke_once = revoke_once
        db.row_factory = sqlite3.Row
        db.executescript("""
          CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY, identity_hash TEXT NOT NULL UNIQUE, user TEXT NOT NULL,
            provider TEXT NOT NULL, amount INTEGER NOT NULL, days INTEGER NOT NULL,
            tx TEXT, prepared INTEGER, paid INTEGER, canceled INTEGER, reason INTEGER,
            provider_time INTEGER, UNIQUE(provider, tx));
        """)

    def create(self, identity, token, provider, plan, tariffs):
        user = telegram_user(identity, token, int(time.time()))
        require(provider in ("click", "payme"))
        tariff = next((p for p in tariffs if p["code"] == plan), None)
        require(tariff and tariff["price"] > 0 and tariff["days"] > 0)
        with self.db:
            order = secrets.token_hex(16)
            self.db.execute("INSERT INTO orders(id, identity_hash, user, provider, amount, days) VALUES(?,?,?,?,?,?)",
                            (order, identity["hash"], user, provider, tariff["price"] * 100, tariff["days"]))
        return order

    def find(self, provider, field, value):
        assert field in ("id", "tx")
        row = self.db.execute(f"SELECT rowid,* FROM orders WHERE provider=? AND {field}=?", (provider, value)).fetchone()
        require(row)
        return row

    def prepare(self, row, tx, amount, provider_time):
        require(tx and row["amount"] == amount and not row["canceled"])
        if row["tx"] is None:
            self.db.execute("UPDATE orders SET tx=?,prepared=?,provider_time=? WHERE id=?",
                            (tx, millis(), provider_time, row["id"]))
        else:
            require(row["tx"] == tx and row["provider_time"] == provider_time)

    def complete(self, row):
        require(row["prepared"] and not row["canceled"])
        if not row["paid"]:
            # The adapter must atomically deduplicate by order ID at the existing
            # access source. Retrying after a lost response must return success.
            self.grant_once(row["id"], row["user"], row["days"])
            self.db.execute("UPDATE orders SET paid=? WHERE id=?", (millis(), row["id"]))

    def click(self, p, service, secret):
        require(service and secret and p["service_id"] == service and p["action"] in ("0", "1"))
        complete = p["action"] == "1"
        parts = [p["click_trans_id"], service, secret, p["merchant_trans_id"]]
        if complete:
            parts.append(p["merchant_prepare_id"])
        parts.extend([p["amount"], p["action"], p["sign_time"]])
        signature = hashlib.md5("".join(parts).encode()).hexdigest()
        require(hmac.compare_digest(signature, p["sign_string"]))
        with self.db:
            self.db.execute("BEGIN IMMEDIATE")
            row = self.find("click", "id", p["merchant_trans_id"])
            require(re.fullmatch(r"[0-9]+(?:\.[0-9]{1,2})?", p["amount"]))
            amount = int(Decimal(p["amount"]) * 100)
            require(row["amount"] == amount and p["click_trans_id"].isdigit())
            result = {"click_trans_id":p["click_trans_id"], "merchant_trans_id":row["id"]}
            if complete:
                require(row["tx"] == p["click_trans_id"] and str(row["rowid"]) == p["merchant_prepare_id"])
                if int(p["error"]) < 0:
                    require(not row["paid"])
                    self.db.execute("UPDATE orders SET canceled=COALESCE(canceled,?) WHERE id=?", (millis(), row["id"]))
                    return dict(result, error=-9, error_note="Cancelled")
                require(int(p["error"]) == 0)
                if not row["paid"]:
                    require(self.confirm_click_receipt(row["tx"], service, row["id"], amount))
                self.complete(row)
                result["merchant_confirm_id"] = row["rowid"]
            else:
                require(int(p["error"]) == 0)
                self.prepare(row, p["click_trans_id"], amount, None)
                result["merchant_prepare_id"] = row["rowid"]
            return dict(result, error=0, error_note="Success")

    def payme(self, request, auth, expected_auth, account_field):
        require(expected_auth and hmac.compare_digest(auth, expected_auth))
        method, p = request["method"], request["params"]
        with self.db:
            self.db.execute("""UPDATE orders SET canceled=?, reason=4 WHERE provider='payme'
                AND provider_time <= ? AND paid IS NULL AND canceled IS NULL""",
                (millis(), millis() - 43200000))
        if method == "GetStatement":
            rows = self.db.execute("""SELECT * FROM orders WHERE provider='payme'
                AND provider_time BETWEEN ? AND ? ORDER BY provider_time, id""", (p["from"], p["to"]))
            return {"transactions": [
                dict(id=r["tx"], time=r["provider_time"], amount=r["amount"], account={account_field:r["id"]},
                     transaction=r["id"], create_time=r["prepared"], perform_time=r["paid"] or 0,
                     cancel_time=r["canceled"] or 0, reason=r["reason"], state=payme_state(r))
                for r in rows]}

        with self.db:
            self.db.execute("BEGIN IMMEDIATE")
            if method in ("CheckPerformTransaction", "CreateTransaction"):
                row = self.find("payme", "id", p["account"][account_field])
                require(type(p["amount"]) is int and row["amount"] == p["amount"])
                if method == "CheckPerformTransaction":
                    require(not row["tx"])
                    return {"allow": True}
                require(isinstance(p["id"], str) and re.fullmatch(r"[0-9a-f]{24}", p["id"]))
                require(type(p["time"]) is int and 0 <= millis() - p["time"] < 43200000)
                self.prepare(row, p["id"], p["amount"], p["time"])
            else:
                row = self.find("payme", "tx", p["id"])
                if method == "PerformTransaction":
                    require(row["paid"] or millis() - row["provider_time"] < 43200000)
                    self.complete(row)
                elif method == "CancelTransaction":
                    if row["paid"] and not row["canceled"]:
                        require(self.revoke_once is not None)
                        self.revoke_once(row["id"], row["user"])
                    self.db.execute("UPDATE orders SET canceled=COALESCE(canceled,?), reason=COALESCE(reason,?) WHERE id=?",
                                    (millis(), p["reason"], row["id"]))
                else:
                    require(method == "CheckTransaction")
            row = self.find("payme", "id", row["id"])
            result = {"transaction":row["id"], "state":payme_state(row)}
            for name, col, methods in [
                ("create_time","prepared",("CreateTransaction","CheckTransaction")),
                ("perform_time","paid",("PerformTransaction","CheckTransaction")),
                ("cancel_time","canceled",("CancelTransaction","CheckTransaction"))]:
                if method in methods:
                    result[name] = row[col] or 0
            if method == "CheckTransaction":
                result["reason"] = row["reason"]
            return result


def payme_state(row):
    if row["canceled"]:
        return -2 if row["paid"] else -1
    return 2 if row["paid"] else 1


def millis():
    return time.time_ns() // 1_000_000


def checkout_url(row, settings):
    if row["provider"] == "click":
        return "https://my.click.uz/services/pay?" + urlencode({
            "service_id": settings["click_service"], "merchant_id": settings["click_merchant"],
            "transaction_param": row["id"], "amount": str(Decimal(row["amount"]) / 100)})
    field = settings["payme_account_field"]
    require(re.fullmatch(r"[A-Za-z0-9_]+", field))
    params = f'm={settings["payme_merchant"]};ac.{field}={row["id"]};a={row["amount"]}'
    return settings["payme_checkout"].rstrip("/") + "/" + base64.b64encode(params.encode()).decode()
