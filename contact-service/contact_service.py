#!/usr/bin/env python3
"""Contact form endpoint for kazansky.dev.

POST /api/contact  {"email", "message", "topic", "website"}

The site is static, so Caddy proxies this one route here. The service checks
the submission, applies a per-IP rate limit and saves it to the Directus
collection `contact_messages` with a create-only token. The token never
reaches the browser.

Responses: 200 {"ok": true} | 400/413 {"ok": false} | 429 {"ok": false}
| 502 {"ok": false} when Directus does not accept the message.

Logs carry the outcome and a salted IP hash, never the message or the email.
"""

from __future__ import annotations

import hashlib
import json
import logging
import os
import re
import secrets
import threading
import time
import urllib.error
import urllib.request
from collections import defaultdict, deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from logging.handlers import RotatingFileHandler
from pathlib import Path
from typing import Callable

ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = ROOT / ".env"
LOG_DIR = ROOT / "logs"
SERVICE_LOG = LOG_DIR / "contact-service.log"

DEFAULT_DIRECTUS_URL = "https://cms.kazansky.dev"
COLLECTION = "contact_messages"
MAX_BODY_BYTES = 16 * 1024
MAX_EMAIL = 254
MAX_MESSAGE = 2000
MAX_TOPIC = 120
RATE_LIMIT = 5
RATE_WINDOW_SECONDS = 10 * 60
DIRECTUS_TIMEOUT_SECONDS = 10
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

log = logging.getLogger("contact-service")


def setup_logging() -> None:
    log.setLevel(logging.INFO)
    log.handlers.clear()
    log.propagate = False
    formatter = logging.Formatter("%(asctime)s %(levelname)s %(message)s")
    stream = logging.StreamHandler()
    stream.setFormatter(formatter)
    log.addHandler(stream)
    try:
        LOG_DIR.mkdir(mode=0o750, exist_ok=True)
        file_handler = RotatingFileHandler(
            SERVICE_LOG, maxBytes=5_000_000, backupCount=3, encoding="utf-8"
        )
        file_handler.setFormatter(formatter)
        log.addHandler(file_handler)
        os.chmod(SERVICE_LOG, 0o640)
    except OSError:
        log.warning("File logging disabled — cannot write %s", SERVICE_LOG)


def load_env() -> dict[str, str]:
    """Values from the repo .env, overridden by the process environment."""
    values: dict[str, str] = {}
    if ENV_FILE.is_file():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, value = line.partition("=")
            values[key.strip()] = value.strip().strip("'").strip('"')
    for key in ("CONTACT_DIRECTUS_TOKEN", "DIRECTUS_URL", "CONTACT_IP_SALT"):
        if os.environ.get(key):
            values[key] = os.environ[key]
    return values


class ValidationError(ValueError):
    pass


def clean_submission(raw: object) -> dict[str, str] | None:
    """Return the fields to save, None for a honeypot hit, or raise ValidationError."""
    if not isinstance(raw, dict):
        raise ValidationError("body must be an object")
    fields = {}
    for key in ("email", "message", "topic", "website"):
        value = raw.get(key, "")
        if value is None:
            value = ""
        if not isinstance(value, str):
            raise ValidationError(f"{key} must be a string")
        fields[key] = value.strip()

    if fields["website"]:
        return None

    email, message, topic = fields["email"], fields["message"], fields["topic"]
    if not email or len(email) > MAX_EMAIL or not EMAIL_RE.match(email):
        raise ValidationError("invalid email")
    if not message or len(message) > MAX_MESSAGE:
        raise ValidationError("invalid message")
    if len(topic) > MAX_TOPIC:
        raise ValidationError("invalid topic")
    return {"email": email, "message": message, "topic": topic or "Project inquiry"}


class RateLimiter:
    def __init__(self, limit: int = RATE_LIMIT, window: float = RATE_WINDOW_SECONDS,
                 clock: Callable[[], float] = time.monotonic) -> None:
        self.limit = limit
        self.window = window
        self.clock = clock
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def allow(self, key: str) -> bool:
        now = self.clock()
        with self._lock:
            hits = self._hits[key]
            while hits and now - hits[0] >= self.window:
                hits.popleft()
            if len(hits) >= self.limit:
                return False
            hits.append(now)
            # Drop idle keys so memory does not grow with every visitor.
            if len(self._hits) > 10_000:
                for stale in [k for k, v in self._hits.items() if not v or now - v[-1] >= self.window]:
                    del self._hits[stale]
            return True


def hash_ip(ip: str, salt: str) -> str:
    return hashlib.sha256(f"{salt}:{ip}".encode("utf-8")).hexdigest()[:16]


def save_to_directus(item: dict[str, str], env: dict[str, str]) -> None:
    """Create one contact_messages item. Raises on any failure."""
    token = env.get("CONTACT_DIRECTUS_TOKEN", "")
    if not token:
        raise RuntimeError("CONTACT_DIRECTUS_TOKEN is not set")
    base = (env.get("DIRECTUS_URL") or DEFAULT_DIRECTUS_URL).rstrip("/")
    request = urllib.request.Request(
        f"{base}/items/{COLLECTION}",
        data=json.dumps(item).encode("utf-8"),
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "kazansky-contact-service/1.0",
        },
    )
    with urllib.request.urlopen(request, timeout=DIRECTUS_TIMEOUT_SECONDS) as response:
        if not 200 <= response.status < 300:
            raise RuntimeError(f"Directus returned {response.status}")


def forwarded_client_ip(handler: BaseHTTPRequestHandler) -> str:
    # Caddy sets X-Forwarded-For from the real peer, so the first entry is the client.
    for header in ("X-Forwarded-For", "X-Real-IP"):
        raw = handler.headers.get(header, "")
        if raw:
            return raw.split(",", 1)[0].strip()
    return handler.client_address[0]


def request_path(handler: BaseHTTPRequestHandler) -> str:
    return handler.path.split("?", 1)[0]


def make_handler(
    save: Callable[[dict[str, str], dict[str, str]], None] = save_to_directus,
    limiter: RateLimiter | None = None,
    env_loader: Callable[[], dict[str, str]] = load_env,
    fallback_salt: str | None = None,
) -> type[BaseHTTPRequestHandler]:
    limiter = limiter or RateLimiter()
    # Without CONTACT_IP_SALT the hash still hides the IP but changes on restart.
    process_salt = fallback_salt or secrets.token_hex(16)

    class Handler(BaseHTTPRequestHandler):
        server_version = "kazansky-contact/1.0"

        def log_message(self, fmt: str, *args) -> None:
            return

        def log_error(self, fmt: str, *args) -> None:
            log.error("%s", fmt % args)

        def _json(self, status: int, body: dict, outcome: str, ip_hash: str = "-") -> None:
            level = logging.WARNING if status >= 400 else logging.INFO
            log.log(level, "contact status=%s outcome=%s ip=%s", status, outcome, ip_hash)
            payload = json.dumps(body).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(payload)

        def do_GET(self) -> None:  # noqa: N802
            if request_path(self) == "/health":
                self._json(200, {"ok": True}, "health")
                return
            self._json(404, {"ok": False}, "not_found")

        def do_POST(self) -> None:  # noqa: N802
            if request_path(self) != "/api/contact":
                self._json(404, {"ok": False}, "not_found")
                return

            env = env_loader()
            ip_hash = hash_ip(forwarded_client_ip(self), env.get("CONTACT_IP_SALT") or process_salt)

            try:
                length = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                length = -1
            if length < 0 or length > MAX_BODY_BYTES:
                self._json(413, {"ok": False}, "too_large", ip_hash)
                return

            if not limiter.allow(ip_hash):
                self._json(429, {"ok": False}, "rate_limited", ip_hash)
                return

            try:
                raw = json.loads(self.rfile.read(length) or b"null")
                item = clean_submission(raw)
            except (json.JSONDecodeError, UnicodeDecodeError, ValidationError):
                self._json(400, {"ok": False}, "invalid", ip_hash)
                return

            if item is None:
                # Honeypot filled: look successful so bots learn nothing.
                self._json(200, {"ok": True}, "honeypot", ip_hash)
                return

            try:
                save({**item, "ip_hash": ip_hash}, env)
            except (urllib.error.URLError, OSError, RuntimeError) as exc:
                log.error("Directus save failed: %s", type(exc).__name__)
                self._json(502, {"ok": False}, "directus_failed", ip_hash)
                return

            self._json(200, {"ok": True}, "saved", ip_hash)

    return Handler


def main() -> None:
    setup_logging()
    host = os.environ.get("CONTACT_SERVICE_HOST", "127.0.0.1")
    port = int(os.environ.get("CONTACT_SERVICE_PORT", "8084"))
    if not load_env().get("CONTACT_DIRECTUS_TOKEN"):
        log.warning("CONTACT_DIRECTUS_TOKEN is not set; every submission will fail with 502")
    server = ThreadingHTTPServer((host, port), make_handler())
    log.info("Listening on http://%s:%s", host, port)
    server.serve_forever()


if __name__ == "__main__":
    main()
