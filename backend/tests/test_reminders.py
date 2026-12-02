import os
from uuid import uuid4

import psycopg
import pytest
import requests
from psycopg import sql

from partiu import create_app, reminders
from partiu.db import get_db


@pytest.mark.parametrize(
    "endpoint",
    [
        None,
        "http://fcm.googleapis.com/a",
        "https://localhost/test",
        "https://fcm.googleapis.com.example.com/a",
        "https://fcm.googleapis.com:444/a",
    ],
)
def test_invalid_destination(endpoint):
    assert not reminders.allowed_endpoint(endpoint)


def test_reminder_lifecycle(monkeypatch, request):
    dsn = os.environ.get("PARTIU_TEST_DATABASE_URL")
    if not dsn:
        pytest.skip("Requer PostgreSQL de testes.")
    monkeypatch.setenv("DATABASE_URL", dsn)
    schema = sql.Identifier("teste_" + uuid4().hex)
    connection = psycopg.connect(dsn, autocommit=True)
    connection.execute(sql.SQL("CREATE SCHEMA {}").format(schema))

    def cleanup():
        connection.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(schema))
        connection.close()

    request.addfinalizer(cleanup)
    monkeypatch.setenv("PGOPTIONS", "-c search_path=" + schema.as_string())
    app = create_app()
    assert app.test_cli_runner().invoke(args=["migrate-db"]).exit_code == 0
    client = app.test_client()
    key = client.get("/api/reminders/key").json
    assert set(key) == {"key"} and len(key["key"]) == 87
    endpoint = "https://fcm.googleapis.com/fcm/send/" + uuid4().hex
    headers = {"Authorization": "Bearer " + str(uuid4())}
    payload = {"endpoint": endpoint, "frequency": 1}
    assert client.put("/api/reminders", json=payload).status_code == 401
    assert (
        client.put("/api/reminders", headers=headers, json=payload).status_code == 204
    )
    assert (
        client.put(
            "/api/reminders", headers=headers, json=payload | {"frequency": 7}
        ).status_code
        == 204
    )
    assert (
        client.put(
            "/api/reminders",
            headers={"Authorization": "Bearer " + str(uuid4())},
            json=payload,
        ).status_code
        == 409
    )
    sent = []

    def receive(_session, prepared, **_kwargs):
        assert prepared.url == endpoint
        assert prepared.headers["Authorization"].startswith("vapid ")
        sent.append(prepared)
        response = requests.Response()
        response.status_code = 201
        return response

    monkeypatch.setattr(requests.Session, "send", receive)
    with app.app_context():
        db = get_db()
        db.execute(
            "UPDATE reminders SET next_delivery=now() WHERE endpoint=%s", (endpoint,)
        )
        db.commit()
        assert reminders.deliver_one()
        assert len(sent) == 1
        assert not reminders.deliver_one()
    assert client.delete("/api/reminders", headers=headers).status_code == 204
    with app.app_context():
        assert (
            get_db()
            .execute("SELECT 1 FROM reminders WHERE endpoint=%s", (endpoint,))
            .fetchone()
            is None
        )
