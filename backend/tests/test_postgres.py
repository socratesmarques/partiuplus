import os
from datetime import date, timedelta

import pytest

from partiu import challenges, create_app
from partiu.db import get_db


def test_migrations_and_daily_rotation_with_postgres(monkeypatch):
    database_url = os.environ.get("PARTIU_TEST_DATABASE_URL")
    if not database_url:
        pytest.skip("Defina PARTIU_TEST_DATABASE_URL para um banco de testes isolado.")
    monkeypatch.setenv("DATABASE_URL", database_url)
    app = create_app()
    runner = app.test_cli_runner()
    first = runner.invoke(args=["migrate-db"])
    assert first.exit_code == 0, first.output
    second = runner.invoke(args=["migrate-db"])
    assert second.exit_code == 0, second.output
    assert "Migração aplicada" not in second.output

    start = date(2026, 1, 1)
    with app.app_context():
        assert (
            get_db()
            .execute("SELECT count(*) AS total FROM challenges")
            .fetchone()["total"]
            == 9
        )
        assert [
            challenges.daily_challenge(start + timedelta(days=i)).subject
            for i in range(3)
        ] == ["Física", "Química", "Computação"]

    monkeypatch.setattr(challenges, "current_day", lambda: start)
    with app.test_client() as client:
        assert client.get("/api/health").json == {"status": "ok"}
        challenge = client.get("/api/challenges/today").json
        assert challenge["date"] == start.isoformat()
        response = client.post(
            "/api/challenges/today/answer",
            json={"id": challenge["id"], "date": challenge["date"], "answer": 0},
        )
        assert response.status_code == 200
        assert response.json["correct"] is True
