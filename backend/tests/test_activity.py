from unittest import TestCase
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from routers import traffic


class ActivityTests(TestCase):
    def setUp(self):
        app = FastAPI()
        app.include_router(traffic.router)
        self.user = {"role": "admin"}
        app.dependency_overrides[traffic.require_user] = lambda: self.user
        self.client = TestClient(app)
        self.addCleanup(self.client.close)
        db = self.enterContext(patch.object(traffic, "get_db"))
        conn = db.return_value.__enter__.return_value
        self.cursor = conn.cursor.return_value.__enter__.return_value

    def test_only_admins(self):
        self.user["role"] = "user"
        self.assertEqual(self.client.get("/traffic/activity").status_code, 403)
        self.cursor.execute.assert_not_called()

    def test_unknown_period(self):
        self.assertEqual(self.client.get("/traffic/activity?period=year").status_code, 422)
        self.cursor.execute.assert_not_called()

    def test_periods_and_empty_intervals(self):
        self.cursor.fetchall.return_value = [{"slot": None, "users": 0}]
        for period, minutes, size in [("hour", 5, 12), ("day", 60, 24), ("week", 360, 28)]:
            with self.subTest(period=period):
                result = self.client.get("/traffic/activity", params={"period": period}).json()
                self.assertEqual(result["counts"], [0] * size)
                self.assertEqual(result["minutes"], minutes)
                self.assertEqual(result["total"], 0)
                params = self.cursor.execute.call_args.args[1]
                self.assertEqual((params[3] - params[2]).total_seconds(), minutes * size * 60)
                self.assertEqual(params[-2:], (None, None))

    def test_server_filter_and_distinct_total(self):
        self.cursor.fetchall.return_value = [
            {"slot": 2, "users": 2}, {"slot": 0, "users": 1}, {"slot": None, "users": 2},
        ]
        result = self.client.get("/traffic/activity?server_id=one").json()
        self.assertEqual(self.cursor.execute.call_args.args[1][-2:], ("one", "one"))
        self.assertEqual(result["counts"][:4], [1, 0, 2, 0])
        self.assertEqual(result["total"], 2)
