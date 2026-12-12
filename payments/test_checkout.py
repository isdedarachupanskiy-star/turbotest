"""Run with python -m unittest discover -s payments. All credentials are ephemeral."""
import base64
import hashlib
import hmac
import json
import secrets
import sqlite3
import subprocess
import time
import unittest
from pathlib import Path
from orders import Orders, Rejected, checkout_url, millis


ROOT = Path(__file__).resolve().parents[1]
TARIFFS = json.loads(subprocess.check_output(["node", "-e",
    "require('./config.js');console.log(JSON.stringify(TURBOTEST_CONFIG.TARIFFS))"], cwd=ROOT))


class CheckoutTest(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.grants = {}
        self.receipt = False
        self.orders = Orders(self.db, lambda key,user,days:self.grants.setdefault(key,(user,days)),
                             lambda *args:self.receipt)
        self.token = secrets.token_hex()
        self.secret = secrets.token_hex()
        self.identity = {"id":123, "auth_date":int(time.time()), "first_name":"Demo"}
        fields = "\n".join(f"{k}={v}" for k,v in sorted(self.identity.items()))
        self.identity["hash"] = hmac.digest(hashlib.sha256(self.token.encode()).digest(), fields.encode(), "sha256").hex()

    def order(self, provider):
        return self.orders.create(self.identity, self.token, provider, TARIFFS[0]["code"], TARIFFS)

    def test_identity_and_reuse(self):
        with self.assertRaises(Rejected):
            self.orders.create(dict(self.identity,id=124),self.token,"payme",TARIFFS[0]["code"],TARIFFS)
        self.order("click")
        with self.assertRaises(sqlite3.IntegrityError):
            self.order("payme")
        self.assertFalse(self.grants)

    def test_click(self):
        order = self.order("click")
        row = self.orders.find("click","id",order)
        url = checkout_url(row, {"click_service":"1","click_merchant":"2"})
        self.assertIn(order,url)
        p = dict(click_trans_id="9",service_id="1",merchant_trans_id=order,amount="10000",action="0",
                 sign_time="2026-12-11 10:00:00",error="0",sign_string="invalid")
        def sign():
            parts = ["9","1",self.secret,order,p.get("merchant_prepare_id",""),p["amount"],p["action"],p["sign_time"]]
            p["sign_string"] = hashlib.md5("".join(parts).encode()).hexdigest()
        def notify():
            return self.orders.click(p,"1",self.secret)
        with self.assertRaises(Rejected): notify()
        sign()
        result = notify()
        self.assertFalse(self.grants)
        p.update(action="1",merchant_prepare_id=str(result["merchant_prepare_id"]))
        sign()
        with self.assertRaises(Rejected): notify()
        self.receipt = True
        self.assertEqual(notify(),notify())
        self.assertEqual(self.grants,{order:("123",7)})

    def test_payme(self):
        order = self.order("payme")
        auth = "Basic " + base64.b64encode(("Paycom:"+self.secret).encode()).decode()
        def notify(method,p,header=auth):
            return self.orders.payme(dict(method=method,params=p),header,auth,"order_id")
        p = dict(account=dict(order_id=order),amount=1000000,time=millis(),id=secrets.token_hex(12))
        with self.assertRaises(Rejected): notify("CreateTransaction",p,"")
        with self.assertRaises(Rejected): notify("CreateTransaction",dict(p,amount=1))
        notify("CreateTransaction",p)
        self.assertFalse(self.grants)
        self.assertEqual(notify("PerformTransaction",p),notify("PerformTransaction",p))
        self.assertEqual(self.grants,{order:("123",7)})

        statement = notify("GetStatement", {"from":p["time"],"to":p["time"]})
        self.assertEqual([r["id"] for r in statement["transactions"]],[p["id"]])
        self.orders.revoke_once = lambda key,user: self.grants.pop(key,None)
        cancel = dict(id=p["id"], reason=1)
        self.assertEqual(notify("CancelTransaction",cancel)["state"],-2)
        self.assertEqual(notify("CancelTransaction",cancel)["state"],-2)
        self.assertFalse(self.grants)
        with self.assertRaises(Rejected): notify("PerformTransaction",p)
