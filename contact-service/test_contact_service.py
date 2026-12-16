"""Run: python3 -m unittest discover -s contact-service"""

from __future__ import annotations

import json
import logging
import sys
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import contact_service as cs  # noqa: E402

VALID = {"email": "client@example.com", "message": "Join us for 15 hours?", "topic": "Part-time", "website": ""}


class FakeClock:
    def __init__(self) -> None:
        self.now = 0.0

    def __call__(self) -> float:
        return self.now


class ContactServiceTest(unittest.TestCase):
    def setUp(self) -> None:
        cs.log.handlers.clear()
        cs.log.propagate = False
        cs.log.addHandler(logging.NullHandler())
        self.saved: list[dict] = []
        self.fail_save = False
        self.clock = FakeClock()

        def save(item: dict, env: dict) -> None:
            if self.fail_save:
                raise urllib.error.URLError("down")
            self.saved.append(item)

        handler = cs.make_handler(
            save=save,
            limiter=cs.RateLimiter(limit=5, window=600, clock=self.clock),
            env_loader=lambda: {"CONTACT_IP_SALT": "test"},
        )
        self.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        self.port = self.server.server_address[1]
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def tearDown(self) -> None:
        self.server.shutdown()
        self.server.server_close()

    def post(self, body: object, ip: str = "203.0.113.7", path: str = "/api/contact") -> tuple[int, dict]:
        data = body if isinstance(body, bytes) else json.dumps(body).encode()
        request = urllib.request.Request(
            f"http://127.0.0.1:{self.port}{path}",
            data=data,
            method="POST",
            headers={"Content-Type": "application/json", "X-Forwarded-For": ip},
        )
        try:
            with urllib.request.urlopen(request, timeout=5) as response:
                return response.status, json.loads(response.read())
        except urllib.error.HTTPError as err:
            return err.code, json.loads(err.read())

    def test_saves_a_valid_message(self) -> None:
        status, body = self.post(VALID)
        self.assertEqual((status, body), (200, {"ok": True}))
        self.assertEqual(len(self.saved), 1)
        item = self.saved[0]
        self.assertEqual(item["email"], "client@example.com")
        self.assertEqual(item["message"], "Join us for 15 hours?")
        self.assertEqual(item["topic"], "Part-time")
        self.assertNotIn("website", item)
        self.assertEqual(item["ip_hash"], cs.hash_ip("203.0.113.7", "test"))
        self.assertNotIn("203.0.113.7", json.dumps(item))

    def test_trims_and_defaults_topic(self) -> None:
        status, _ = self.post({**VALID, "message": "  hi  ", "topic": ""})
        self.assertEqual(status, 200)
        self.assertEqual(self.saved[0]["message"], "hi")
        self.assertEqual(self.saved[0]["topic"], "Project inquiry")

    def test_rejects_invalid_input(self) -> None:
        cases = [
            {**VALID, "email": "not-an-email"},
            {**VALID, "email": ""},
            {**VALID, "message": "   "},
            {**VALID, "message": "x" * 2001},
            {**VALID, "topic": "x" * 121},
            {**VALID, "email": 5},
            ["not", "an", "object"],
            b"{broken json",
        ]
        for body in cases:
            with self.subTest(body=body):
                status, response = self.post(body, ip=f"198.51.100.{cases.index(body)}")
                self.assertEqual((status, response), (400, {"ok": False}))
        self.assertEqual(self.saved, [])

    def test_honeypot_looks_successful_but_saves_nothing(self) -> None:
        status, body = self.post({**VALID, "website": "https://spam.example"})
        self.assertEqual((status, body), (200, {"ok": True}))
        self.assertEqual(self.saved, [])

    def test_rate_limits_per_ip_and_recovers(self) -> None:
        for _ in range(5):
            self.assertEqual(self.post(VALID)[0], 200)
        self.assertEqual(self.post(VALID), (429, {"ok": False}))
        self.assertEqual(self.post(VALID, ip="192.0.2.1")[0], 200)
        self.clock.now += 601
        self.assertEqual(self.post(VALID)[0], 200)

    def test_reports_directus_failure(self) -> None:
        self.fail_save = True
        self.assertEqual(self.post(VALID), (502, {"ok": False}))

    def test_rejects_oversized_body(self) -> None:
        status, _ = self.post({**VALID, "message": "x" * (cs.MAX_BODY_BYTES + 1)})
        self.assertEqual(status, 413)

    def test_unknown_path_and_health(self) -> None:
        self.assertEqual(self.post(VALID, path="/other")[0], 404)
        with urllib.request.urlopen(f"http://127.0.0.1:{self.port}/health", timeout=5) as response:
            self.assertEqual(json.loads(response.read()), {"ok": True})


class SaveToDirectusTest(unittest.TestCase):
    def test_requires_token(self) -> None:
        with self.assertRaises(RuntimeError):
            cs.save_to_directus({"email": "a@b.co"}, {})


if __name__ == "__main__":
    unittest.main()
