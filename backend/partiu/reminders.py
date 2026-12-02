import base64
import hashlib
import os
import re
import time
from urllib.parse import urlsplit

import click
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec
from flask import Blueprint, abort, current_app, jsonify, request
from flask.cli import with_appcontext
from psycopg import Error as DatabaseError
from psycopg.errors import UniqueViolation
from pywebpush import WebPushException, webpush
from requests import RequestException

from .db import get_db

api = Blueprint("reminders", __name__, url_prefix="/api/reminders")


def encoded(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def identity():
    db = get_db()
    row = db.execute("SELECT * FROM push_identity").fetchone()
    if row:
        return row
    key = ec.generate_private_key(ec.SECP256R1())
    private = key.private_bytes(
        serialization.Encoding.DER,
        serialization.PrivateFormat.PKCS8,
        serialization.NoEncryption(),
    )
    public = key.public_key().public_bytes(
        serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint
    )
    db.execute(
        "INSERT INTO push_identity (private_key, public_key) VALUES (%s, %s) ON CONFLICT DO NOTHING",
        (encoded(private), encoded(public)),
    )
    db.commit()
    return db.execute("SELECT * FROM push_identity").fetchone()


@api.get("/key")
def public_key():
    return jsonify(key=identity()["public_key"])


def owner():
    token = request.headers.get("Authorization", "")
    if not re.fullmatch(r"Bearer [a-f0-9-]{36}", token):
        abort(401)
    return hashlib.sha256(token.encode()).hexdigest()


def allowed_endpoint(endpoint):
    if not isinstance(endpoint, str) or len(endpoint) > 2048:
        return False
    try:
        url = urlsplit(endpoint)
        host = url.hostname or ""
        approved = host in {
            "fcm.googleapis.com",
            "web.push.apple.com",
            "updates.push.services.mozilla.com",
        } or host.endswith((".push.apple.com", ".notify.windows.com"))
        return (
            approved
            and url.scheme == "https"
            and url.port in (443, None)
            and url.username is None
            and url.password is None
            and not url.fragment
            and len(url.path) > 1
            and not any(char.isspace() or char == chr(92) for char in endpoint)
        )
    except ValueError:
        return False


@api.put("")
def configure():
    digest = owner()
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not allowed_endpoint(payload.get("endpoint")):
        abort(400, description="Serviço de avisos incompatível.")
    frequency = payload.get("frequency")
    if type(frequency) is not int or frequency not in (1, 7):
        abort(400, description="Selecione a frequência.")
    identity()
    db = get_db()
    try:
        db.execute(
            """INSERT INTO reminders (owner_hash, endpoint, frequency, next_delivery)
            VALUES (%s,%s,%s,now() + make_interval(days => %s))
            ON CONFLICT (owner_hash) DO UPDATE SET endpoint=excluded.endpoint,
            frequency=excluded.frequency, failures=0,
            next_delivery=CASE WHEN reminders.frequency=excluded.frequency THEN reminders.next_delivery ELSE excluded.next_delivery END""",
            (digest, payload["endpoint"], frequency, frequency),
        )
        db.commit()
    except UniqueViolation:
        db.rollback()
        abort(409, description="Renove a inscrição no navegador.")
    return "", 204


@api.delete("")
def disable():
    db = get_db()
    db.execute("DELETE FROM reminders WHERE owner_hash=%s", (owner(),))
    db.commit()
    return "", 204


def deliver_one():
    db = get_db()
    with db.transaction():
        row = db.execute(
            "SELECT * FROM reminders WHERE next_delivery <= now() ORDER BY next_delivery LIMIT 1 FOR UPDATE SKIP LOCKED"
        ).fetchone()
        if not row:
            return False
        digest = row["owner_hash"]
        try:
            webpush(
                subscription_info={"endpoint": row["endpoint"]},
                vapid_private_key=identity()["private_key"],
                vapid_claims={
                    "sub": os.environ.get(
                        "VAPID_SUBJECT", "mailto:partiuplus@example.org"
                    )
                },
                ttl=3600,
                timeout=8,
            )
        except (WebPushException, RequestException) as error:
            response = getattr(error, "response", None)
            expired = response is not None and response.status_code in (404, 410)
            if expired or row["failures"] >= 4:
                db.execute("DELETE FROM reminders WHERE owner_hash=%s", (digest,))
            else:
                db.execute(
                    "UPDATE reminders SET failures=failures+1, next_delivery=now()+interval '6 hours' WHERE owner_hash=%s",
                    (digest,),
                )
        else:
            db.execute(
                "UPDATE reminders SET failures=0, next_delivery=now()+make_interval(days => frequency) WHERE owner_hash=%s",
                (digest,),
            )
    return True


@click.command("deliver-reminders")
@with_appcontext
def deliver_reminders():
    """Entrega avisos de inscrições opt-in."""
    while True:
        try:
            if not deliver_one():
                time.sleep(30)
        except DatabaseError:
            current_app.logger.warning("Banco de lembretes indisponível")
            from .db import close_db

            close_db(None)
            time.sleep(30)
