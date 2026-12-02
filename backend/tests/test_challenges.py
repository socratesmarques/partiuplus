from datetime import date

import pytest

from partiu import challenges as catalogue
from partiu import create_app

DAY = date(2026, 12, 1)
CHALLENGE = catalogue.Challenge(
    id="teste",
    subject="Física",
    title="Desafio de teste",
    summary="Resumo fictício",
    prompt="Qual é a resposta?",
    options=["Primeira", "Segunda", "Terceira"],
    correct_option=1,
    hint="Tente outra opção.",
    explanation="A segunda opção é a correta.",
    minutes=2,
    xp=40,
)


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(catalogue, "current_day", lambda: DAY)
    monkeypatch.setattr(catalogue, "daily_challenge", lambda _day: CHALLENGE)
    return create_app().test_client()


def submit(client, answer, **overrides):
    payload = {"id": CHALLENGE.id, "date": DAY.isoformat(), "answer": answer}
    return client.post("/api/challenges/today/answer", json=payload | overrides)


def test_public_challenge_keeps_answer_private(client):
    response = client.get("/api/challenges/today")
    assert response.status_code == 200
    assert response.headers["Cache-Control"] == "no-store"
    assert response.json["date"] == DAY.isoformat()
    assert response.json["options"] == CHALLENGE.options
    assert {"correct_option", "hint", "explanation"}.isdisjoint(response.json)


def test_wrong_answer_gives_hint_and_allows_retry(client):
    assert submit(client, 0).json == {
        "correct": False,
        "feedback": CHALLENGE.hint,
        "xp": 0,
    }
    assert submit(client, 1).json == {
        "correct": True,
        "feedback": CHALLENGE.explanation,
        "xp": 40,
    }


@pytest.mark.parametrize("answer", [-1, 3, True, "1", None, 1.5])
def test_bad_answer_is_rejected(client, answer):
    response = submit(client, answer)
    assert response.status_code == 400
    assert response.is_json


def test_day_change_rejects_previous_mission(client):
    assert submit(client, 1, date="2026-11-30").status_code == 409
    assert submit(client, 1, id="outra-missao").status_code == 409


def test_invalid_payload_is_rejected(client):
    response = client.post("/api/challenges/today/answer", json={"answer": 1})
    assert response.status_code == 400
