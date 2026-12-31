from unittest import TestCase
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from routers import users


class ChangePasswordTests(TestCase):
    def setUp(self):
        self.enterContext(patch("rate_limiter._check_rate_limit", return_value=True))
        app = FastAPI()
        app.include_router(users.router)
        self.admin = {"username": "admin", "role": "admin"}
        app.dependency_overrides[users.require_user] = lambda: self.admin
        app.dependency_overrides[users.require_admin] = lambda: self.admin
        self.client = TestClient(app)
        self.addCleanup(self.client.close)
        db = self.enterContext(patch.object(users, "get_db"))
        self.conn = db.return_value.__enter__.return_value
        self.cur = self.conn.cursor.return_value.__enter__.return_value
        self.cur.fetchone.return_value = {"role": "admin", "password": "stored"}
        self.verify = self.enterContext(patch.object(users, "verify_password"))
        self.enterContext(patch.object(users, "hash_password", return_value="new_hash"))
        self.revoke = self.enterContext(patch.object(users, "revoke_all_user_tokens"))

    def change(self, username="admin", **fields):
        return self.client.post(f"/users/{username}/change-password",
                                json={"new_password": "new-password", **fields})

    def test_admin_must_supply_correct_password(self):
        self.verify.return_value = False
        self.assertEqual(self.change().status_code, 422)
        self.assertEqual(self.change(password="").status_code, 422)
        self.assertEqual(self.change(password="wrong").status_code, 401)
        self.verify.assert_called_once_with("wrong", "stored")
        self.conn.commit.assert_not_called()
        self.revoke.assert_not_called()

    def test_admin_changes_own_password(self):
        self.verify.return_value = True
        self.assertEqual(self.change(password="current").status_code, 200)
        self.verify.assert_called_once_with("current", "stored")
        self.assertEqual(self.cur.execute.call_args.args[1], ("new_hash", "admin"))
        self.revoke.assert_called_once_with("admin", self.conn)
        self.conn.commit.assert_called_once()

    def test_update_cannot_bypass_password_check(self):
        response = self.client.put("/users/admin", json={"password": "new-password"})
        self.assertEqual(response.status_code, 403)
        self.conn.commit.assert_not_called()

    def test_admin_can_only_reset_non_admin_passwords(self):
        self.assertEqual(self.change("other").status_code, 403)
        self.conn.commit.assert_not_called()
        self.cur.fetchone.return_value = {"role": "user", "password": "stored"}
        self.assertEqual(self.change("other").status_code, 200)
        self.verify.assert_not_called()
        self.revoke.assert_called_once_with("other", self.conn)
