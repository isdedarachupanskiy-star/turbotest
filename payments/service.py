"""HTTP dispatcher for a configured server. No credentials or deployment defaults."""
import base64
import hmac
import sqlite3

from orders import Rejected, checkout_url


def dispatch(orders, settings, tariffs, method, path, payload, authorization=""):
    """Return HTTP status and JSON body. The host supplies decoded JSON or Click form data."""
    if method == "GET" and path == "/website/orders/options":
        return 200, {"bot":settings["bot"], "plans":tariffs}
    if method != "POST":
        return 405, {}
    try:
        if path == "/website/orders":
            provider = payload["provider"]
            order = orders.create(payload["identity"], settings["bot_token"], provider, payload["plan"], tariffs)
            return 201, {"checkout":checkout_url(orders.find(provider,"id",order), settings)}
        if path == "/callbacks/click":
            try:
                return 200, orders.click(payload,settings["click_service"],settings["click_secret"])
            except (Rejected, ValueError, KeyError, TypeError, sqlite3.IntegrityError):
                return 200, {"error":-8, "error_note":"Rejected"}
        if path == "/callbacks/payme":
            auth = "Basic " + base64.b64encode(("Paycom:" + settings["payme_key"]).encode()).decode()
            response = {"id":payload.get("id"), "jsonrpc":"2.0"}
            try:
                if not settings["payme_key"] or not hmac.compare_digest(auth, authorization):
                    response["error"] = {"code":-32504,"message":"Unauthorized"}
                else:
                    response["result"] = orders.payme(payload,authorization,auth,settings["payme_account_field"])
            except (Rejected, ValueError, KeyError, TypeError, sqlite3.IntegrityError):
                response["error"] = {"code":-31008,"message":"Operation rejected"}
            return 200, response
        return 404, {}
    except (ValueError, KeyError, TypeError, sqlite3.IntegrityError):
        return 400, {"error":"Invalid order"}
