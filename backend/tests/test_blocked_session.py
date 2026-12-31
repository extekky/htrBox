"""Run with PYTHONPATH=source and test configuration. No real DB or payments."""
from unittest import TestCase
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

import auth_jwt
from routers import auth, hysteria, payments, servers, users


class BlockedSessionTests(TestCase):
    def setUp(self):
        app = FastAPI()
        for module in (auth, users, hysteria, servers, payments):
            app.include_router(module.router)
        self.client = TestClient(app, base_url="https://testserver")
        self.addCleanup(self.client.close)
        self.row = dict(username="test", role="user", allowed=False, active=True,
                        awaiting_activation=False, usedTraffic=0, statuses=[], expires_at=None, password="hash")
        db = self.enterContext(patch.object(auth_jwt, "get_db"))
        for module in (auth, servers):
            self.enterContext(patch.object(module, "get_db", db))
        db.return_value.__enter__.return_value.cursor.return_value.__enter__.return_value.fetchone.return_value = self.row
        self.pay_db = self.enterContext(patch.object(payments, "get_db"))
        self.client.headers["Authorization"] = "Bearer " + auth_jwt.create_access_token("test")

    def test_login_and_restore(self):
        with patch.object(auth, "verify_password", return_value=False):
            self.assertEqual(self.client.post("/auth/login", json=dict(username="test", password="bad")).status_code, 401)
        with patch.object(auth, "verify_password", return_value=True), patch.object(auth, "create_refresh_token", return_value="cookie"):
            login = self.client.post("/auth/login", json=dict(username="test", password="correct"))
            self.assertFalse(login.json()["user"]["allowed"])
            with patch.object(auth, "validate_refresh_token", return_value="test"), patch.object(auth, "revoke_refresh_token"):
                refresh = self.client.post("/auth/refresh")
                self.client.headers["Authorization"] = "Bearer " + refresh.json()["access_token"]
        self.assertFalse(self.client.get("/users/me").json()["allowed"])

    def test_block_applies_to_existing_tokens_and_admins(self):
        for role in ("user", "admin"):
            self.row["role"] = role
            for path in ("/payments/plans", "/payments/orders/current", "/generate-url/test", "/servers", "/users"):
                with self.subTest(role=role, path=path):
                    self.assertEqual(self.client.get(path).status_code, 403)
            for path in ("/payments/sbp", "/users/test/regenerate-hy", "/users/test/change-password"):
                with self.subTest(role=role, path=path):
                    response = self.client.post(path, json={"new_password": "example123"} if path.endswith("password") else {})
                    self.assertEqual(response.status_code, 403)
        self.pay_db.assert_not_called()

    def test_inactive_user_can_access_plans(self):
        self.row.update(allowed=True, active=False)
        self.pay_db.return_value.__enter__.return_value.cursor.return_value.__enter__.return_value.fetchall.return_value = []
        self.assertEqual(self.client.get("/payments/plans").status_code, 200)

    def test_block_during_checkout(self):
        self.enterContext(patch.object(payments, "_require_lava_config"))
        self.row.update(allowed=True, active=False)
        cur = self.pay_db.return_value.__enter__.return_value.cursor.return_value.__enter__.return_value
        cur.fetchone.side_effect = [{"id": 1}, {"allowed": False}]
        self.assertEqual(self.client.post("/payments/sbp", json={}).status_code, 403)
        self.assertEqual(cur.execute.call_count, 2)

    def test_trial_offer_does_not_return_after_deactivation(self):
        import sqlite3

        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        db.row_factory = sqlite3.Row
        db.execute("""CREATE TABLE users (
            username TEXT, password TEXT, hyPassword TEXT, allowed BOOL,
            usedTraffic REAL, active BOOL, role TEXT, expires_at TEXT,
            awaiting_activation BOOL DEFAULT FALSE
        )""")
        with patch.object(users, "get_db") as pool, patch.object(users, "hash_password", return_value="hash"):
            cur = pool.return_value.__enter__.return_value.cursor.return_value.__enter__.return_value
            # SQLite does not support PostgreSQL row locks.
            cur.execute.side_effect = lambda sql, params: db.execute(
                sql.removesuffix(" FOR UPDATE").replace("%s", "?"), params
            )
            cur.fetchone.return_value = {"role": "user"}
            users.register_user(users.RegisterUserRequest(username="trial", password="test-only"))

            def profile():
                row = db.execute("SELECT * FROM users").fetchone()
                return users.get_me(dict(row, statuses=[]))

            self.assertTrue(profile().awaiting_activation)
            admin = {"username": "admin"}
            users.update_user("trial", users.UpdateUserRequest(active=True), admin)
            self.assertFalse(profile().awaiting_activation)
            users.update_user("trial", users.UpdateUserRequest(active=False, expires_at=None), admin)
            self.assertFalse(profile().awaiting_activation)

    def test_paid_invoice_cannot_unblock_account(self):
        import sqlite3

        db = sqlite3.connect(":memory:", check_same_thread=False)
        self.addCleanup(db.close)
        db.execute("CREATE TABLE users (username TEXT, allowed BOOL, active BOOL, expires_at TEXT, awaiting_activation BOOL)")
        db.execute("INSERT INTO users VALUES ('test', FALSE, FALSE, NULL, TRUE)")
        cur = self.pay_db.return_value.__enter__.return_value.cursor.return_value.__enter__.return_value
        cur.fetchone.side_effect = [
            dict(id=1, username="test", status="pending", amount_minor=10000,
                 user_expires_at=None, period_days=30),
            dict(id=2),
        ]

        def apply_subscription(sql, params):
            if sql.strip().startswith("UPDATE users"):
                cur.rowcount = db.execute(sql.replace("%s", "?"), (str(params[0]), params[1])).rowcount

        cur.execute.side_effect = apply_subscription
        payload = dict(invoice_id="invoice", order_id="order", status="success", amount="100.00")
        with patch.object(payments, "_is_valid_webhook_signature", return_value=(payload, True)):
            response = self.client.post("/payments/lava/webhook", json=payload)
        self.assertEqual(response.json()["status"], "processed")
        self.assertEqual(db.execute("SELECT allowed, active, expires_at FROM users").fetchone(), (0, 0, None))
