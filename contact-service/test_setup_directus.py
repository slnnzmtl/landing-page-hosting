"""Run: python3 -m unittest discover -s contact-service"""

from __future__ import annotations

import io
import json
import sys
import unittest
import urllib.parse
from contextlib import redirect_stderr
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import setup_directus as sd  # noqa: E402


class FakeDirectus:
    """Just enough of the Directus 11 REST API for setup()."""

    def __init__(self, version: str = "11.12.0") -> None:
        self.version = version
        self.collections: dict[str, dict] = {}
        self.fields: dict[str, dict[str, dict]] = {}
        self.tables: dict[str, list[dict]] = {k: [] for k in ("policies", "permissions", "roles", "access", "users")}
        self.writes: list[tuple[str, str]] = []
        self._id = 0

    def _new_id(self) -> str:
        self._id += 1
        return f"id-{self._id}"

    def __call__(self, method: str, path: str, body=None):
        parsed = urllib.parse.urlparse(path)
        parts = parsed.path.strip("/").split("/")
        if method != "GET":
            self.writes.append((method, parsed.path))

        if parsed.path == "/server/info":
            return {"version": self.version}

        if parts[0] == "collections":
            if method == "GET":
                if parts[1] not in self.collections:
                    raise sd.DirectusError(403, path, "forbidden")
                return self.collections[parts[1]]
            self.collections[body["collection"]] = body
            if body.get("schema") is not None:
                self.fields[body["collection"]] = {f["field"]: f for f in body.get("fields", [])}
            return body

        if parts[0] == "fields":
            collection = parts[1]
            if method == "GET":
                if parts[2] not in self.fields.get(collection, {}):
                    raise sd.DirectusError(403, path, "forbidden")
                return self.fields[collection][parts[2]]
            self.fields[collection][body["field"]] = body
            return body

        table = self.tables[parts[0]]
        if method == "GET":
            flt = json.loads(urllib.parse.parse_qs(parsed.query)["filter"][0])
            return [row for row in table if all(row.get(k) == v["_eq"] for k, v in flt.items())][:1]
        if method == "POST":
            row = {"id": self._new_id(), **body}
            table.append(row)
            return row
        if method == "PATCH":
            row = next(r for r in table if r["id"] == parts[1])
            row.update(body)
            return row
        raise AssertionError(f"unexpected {method} {path}")


def run(fake: FakeDirectus, **kwargs):
    with redirect_stderr(io.StringIO()):
        return sd.setup(fake, new_token=lambda: "tok-" + str(len(fake.writes)), **kwargs)


class SetupDirectusTest(unittest.TestCase):
    def test_first_run_creates_everything(self) -> None:
        fake = FakeDirectus()
        token = run(fake)

        self.assertTrue(token)
        self.assertIsNone(fake.collections[sd.FOLDER]["schema"])
        self.assertEqual(fake.collections[sd.COLLECTION]["meta"]["group"], sd.FOLDER)
        self.assertEqual(
            set(fake.fields[sd.COLLECTION]),
            {"id", "status", "date_created", "email", "topic", "message", "ip_hash"},
        )

        policy, = fake.tables["policies"]
        self.assertFalse(policy["admin_access"])
        self.assertFalse(policy["app_access"])

        permission, = fake.tables["permissions"]
        self.assertEqual(
            (permission["policy"], permission["collection"], permission["action"]),
            (policy["id"], sd.COLLECTION, "create"),
        )
        # Directus 12 without a license refuses field lists, so the permission covers all fields.
        self.assertEqual(permission["fields"], ["*"])
        self.assertIsNone(permission["permissions"])
        self.assertIsNone(permission["validation"])

        role, = fake.tables["roles"]
        access, = fake.tables["access"]
        self.assertEqual((access["role"], access["policy"]), (role["id"], policy["id"]))

        user, = fake.tables["users"]
        self.assertEqual((user["role"], user["token"], user["status"]), (role["id"], token, "active"))
        self.assertNotIn("password", user)

    def test_second_run_changes_nothing(self) -> None:
        fake = FakeDirectus()
        run(fake)
        writes = len(fake.writes)
        self.assertIsNone(run(fake))
        self.assertEqual(len(fake.writes), writes)

    def test_adds_missing_fields_to_existing_collection(self) -> None:
        fake = FakeDirectus()
        run(fake)
        del fake.fields[sd.COLLECTION]["ip_hash"]
        run(fake)
        self.assertIn("ip_hash", fake.fields[sd.COLLECTION])

    def test_rotate_token_updates_the_same_user(self) -> None:
        fake = FakeDirectus()
        first = run(fake)
        second = run(fake, rotate_token=True)
        user, = fake.tables["users"]
        self.assertNotEqual(first, second)
        self.assertEqual(user["token"], second)

    def test_refuses_old_directus(self) -> None:
        with self.assertRaises(SystemExit):
            run(FakeDirectus(version="10.13.0"))


if __name__ == "__main__":
    unittest.main()
