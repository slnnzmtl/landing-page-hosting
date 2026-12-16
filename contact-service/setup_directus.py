#!/usr/bin/env python3
"""One-time Directus 11 setup for the contact form.

Creates, skipping anything that already exists:
  - the `folder_inbox` collection folder
  - the `contact_messages` collection and its fields
  - a "Contact writer" policy that may only create contact_messages (no read,
    update or delete), a role with that policy, and a user
  - a static token for that user, printed once for CONTACT_DIRECTUS_TOKEN

Run it yourself with an admin token; it is not stored anywhere:

    python3 contact-service/setup_directus.py
    # prompts for the admin token; or set DIRECTUS_ADMIN_TOKEN in the shell
    # DIRECTUS_URL defaults to https://cms.kazansky.dev

Pass --rotate-token to give the existing service user a new token.
"""

from __future__ import annotations

import argparse
import getpass
import json
import os
import secrets
import sys
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Callable

DEFAULT_DIRECTUS_URL = "https://cms.kazansky.dev"
FOLDER = "folder_inbox"
COLLECTION = "contact_messages"
NAME = "Contact writer"
SERVICE_USER_EMAIL = "contact-service@kazansky.dev"

FOLDER_DEF = {
    "collection": FOLDER,
    "meta": {"icon": "inbox", "note": "Messages people send to you through the site.", "collapse": "open"},
    "schema": None,
}

FIELDS = [
    {
        "field": "id",
        "type": "uuid",
        "meta": {"special": ["uuid"], "interface": "input", "readonly": True, "hidden": True},
        "schema": {"is_primary_key": True, "length": 36, "has_auto_increment": False},
    },
    {
        "field": "status",
        "type": "string",
        "meta": {
            "interface": "select-dropdown",
            "display": "labels",
            "width": "half",
            "options": {"choices": [
                {"text": "New", "value": "new"},
                {"text": "Read", "value": "read"},
                {"text": "Replied", "value": "replied"},
                {"text": "Spam", "value": "spam"},
            ]},
            "display_options": {"choices": [
                {"text": "New", "value": "new", "foreground": "#FFFFFF", "background": "#2ECDA7"},
                {"text": "Read", "value": "read"},
                {"text": "Replied", "value": "replied"},
                {"text": "Spam", "value": "spam", "foreground": "#FFFFFF", "background": "#E35169"},
            ]},
        },
        "schema": {"default_value": "new", "is_nullable": False},
    },
    {
        "field": "date_created",
        "type": "timestamp",
        "meta": {
            "special": ["date-created"],
            "interface": "datetime",
            "display": "datetime",
            "display_options": {"relative": True},
            "readonly": True,
            "width": "half",
        },
        "schema": {},
    },
    {
        "field": "email",
        "type": "string",
        "meta": {"interface": "input", "required": True, "width": "half", "options": {"iconLeft": "alternate_email"}},
        "schema": {"is_nullable": False, "max_length": 254},
    },
    {
        "field": "topic",
        "type": "string",
        "meta": {"interface": "input", "width": "half"},
        "schema": {"max_length": 120},
    },
    {
        "field": "message",
        "type": "text",
        "meta": {"interface": "input-multiline", "required": True, "width": "full"},
        "schema": {"is_nullable": False},
    },
    {
        "field": "ip_hash",
        "type": "string",
        "meta": {
            "interface": "input",
            "readonly": True,
            "width": "half",
            "note": "Salted hash of the sender's IP, for spotting repeat senders.",
        },
        "schema": {"max_length": 64},
    },
]

COLLECTION_DEF = {
    "collection": COLLECTION,
    "meta": {
        "icon": "mail",
        "note": "Contact form messages, written by contact-service/ with a create-only token.",
        "group": FOLDER,
        "display_template": "{{email}} · {{topic}}",
        "archive_field": "status",
        "archive_value": "spam",
        "unarchive_value": "new",
        "archive_app_filter": True,
    },
    "schema": {},
    "fields": FIELDS,
}

Request = Callable[[str, str, Any], Any]


class DirectusError(RuntimeError):
    def __init__(self, status: int, path: str, detail: str) -> None:
        super().__init__(f"{status} on {path}: {detail}")
        self.status = status


def make_request(base_url: str, token: str) -> Request:
    def request(method: str, path: str, body: Any = None) -> Any:
        data = None if body is None else json.dumps(body).encode("utf-8")
        req = urllib.request.Request(
            f"{base_url.rstrip('/')}{path}",
            data=data,
            method=method,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
                "Accept": "application/json",
                "User-Agent": "kazansky-contact-setup/1.0",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as response:
                raw = response.read()
        except urllib.error.HTTPError as err:
            detail = err.read().decode("utf-8", "replace")[:500]
            raise DirectusError(err.code, path, detail) from None
        return json.loads(raw)["data"] if raw else None

    return request


def query(path: str, **params: Any) -> str:
    encoded = {k: json.dumps(v) if isinstance(v, (dict, list)) else v for k, v in params.items()}
    return f"{path}?{urllib.parse.urlencode(encoded)}"


def exists(request: Request, path: str) -> bool:
    try:
        request("GET", path, None)
        return True
    except DirectusError as err:
        if err.status in (403, 404):
            return False
        raise


def find_one(request: Request, path: str, flt: dict) -> dict | None:
    rows = request("GET", query(path, filter=flt, limit=1, fields="*"), None)
    return rows[0] if rows else None


def log(message: str) -> None:
    print(message, file=sys.stderr)


def setup(request: Request, rotate_token: bool = False, new_token: Callable[[], str] = lambda: secrets.token_urlsafe(32)) -> str | None:
    """Create whatever is missing. Returns a new token when one was set, else None."""
    info = request("GET", "/server/info", None)
    version = str((info or {}).get("version", ""))
    if version and not version.startswith(("11", "12")):
        raise SystemExit(f"Directus {version} found; this script needs Directus 11 (policies).")

    if exists(request, f"/collections/{FOLDER}"):
        log(f"= folder {FOLDER} exists")
    else:
        request("POST", "/collections", FOLDER_DEF)
        log(f"+ folder {FOLDER}")

    if exists(request, f"/collections/{COLLECTION}"):
        log(f"= collection {COLLECTION} exists; checking fields")
        for field in FIELDS:
            if exists(request, f"/fields/{COLLECTION}/{field['field']}"):
                continue
            request("POST", f"/fields/{COLLECTION}", field)
            log(f"+ field {field['field']}")
    else:
        request("POST", "/collections", COLLECTION_DEF)
        log(f"+ collection {COLLECTION} with {len(FIELDS)} fields")

    policy = find_one(request, "/policies", {"name": {"_eq": NAME}})
    if policy:
        log(f"= policy {NAME} exists")
    else:
        policy = request("POST", "/policies", {
            "name": NAME,
            "icon": "mail",
            "description": "Create contact_messages only. Used by contact-service/.",
            "admin_access": False,
            "app_access": False,
        })
        log(f"+ policy {NAME}")

    permission = find_one(request, "/permissions", {
        "policy": {"_eq": policy["id"]},
        "collection": {"_eq": COLLECTION},
        "action": {"_eq": "create"},
    })
    if permission:
        log("= create permission exists")
    else:
        request("POST", "/permissions", {
            "policy": policy["id"],
            "collection": COLLECTION,
            "action": "create",
            # Directus 12 without a license refuses field lists other than "*"
            # (custom_permission_rules_enabled), so the field limit can't be set here.
            "fields": ["*"],
            "permissions": None,
            "validation": None,
        })
        log(f"+ create permission on {COLLECTION} (all fields)")

    role = find_one(request, "/roles", {"name": {"_eq": NAME}})
    if role:
        log(f"= role {NAME} exists")
    else:
        role = request("POST", "/roles", {"name": NAME, "icon": "mail"})
        log(f"+ role {NAME}")

    access = find_one(request, "/access", {"role": {"_eq": role["id"]}, "policy": {"_eq": policy["id"]}})
    if not access:
        request("POST", "/access", {"role": role["id"], "policy": policy["id"]})
        log("+ policy attached to role")

    user = find_one(request, "/users", {"email": {"_eq": SERVICE_USER_EMAIL}})
    if user and not rotate_token:
        log(f"= user {SERVICE_USER_EMAIL} exists; token unchanged (use --rotate-token for a new one)")
        return None

    token = new_token()
    if user:
        request("PATCH", f"/users/{user['id']}", {"token": token, "role": role["id"], "status": "active"})
        log(f"~ new token for {SERVICE_USER_EMAIL}")
    else:
        request("POST", "/users", {
            "first_name": "Contact",
            "last_name": "service",
            "email": SERVICE_USER_EMAIL,
            "role": role["id"],
            "status": "active",
            "token": token,
            "description": "Used by contact-service/ on the VPS. No password, token only.",
        })
        log(f"+ user {SERVICE_USER_EMAIL} with a static token")
    return token


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--rotate-token", action="store_true", help="give the existing service user a new token")
    args = parser.parse_args()

    base_url = os.environ.get("DIRECTUS_URL") or DEFAULT_DIRECTUS_URL
    admin_token = os.environ.get("DIRECTUS_ADMIN_TOKEN") or getpass.getpass(f"Admin token for {base_url}: ")
    if not admin_token:
        raise SystemExit("No admin token given.")

    try:
        token = setup(make_request(base_url, admin_token), rotate_token=args.rotate_token)
    except DirectusError as err:
        raise SystemExit(f"Directus refused a request: {err}") from None

    log(f"Done. Open {base_url}/admin/content/{COLLECTION}")
    if token:
        log("\nPut this in the VPS .env (shown once):")
        print(f"CONTACT_DIRECTUS_TOKEN={token}")


if __name__ == "__main__":
    main()
