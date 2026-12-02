from dataclasses import dataclass
from datetime import date, datetime
from zoneinfo import ZoneInfo

from flask import Blueprint, abort, jsonify, request

from .db import get_db

api = Blueprint("api", __name__, url_prefix="/api")
CAMPUS_ZONE = ZoneInfo("America/Fortaleza")
ROTATION_START = date(2026, 1, 1)


@dataclass(frozen=True)
class Challenge:
    id: str
    subject: str
    title: str
    summary: str
    prompt: str
    options: list[str]
    correct_option: int
    hint: str
    explanation: str
    minutes: int
    xp: int

    def for_day(self, day):
        return {
            "id": self.id,
            "date": day.isoformat(),
            "subject": self.subject,
            "title": self.title,
            "summary": self.summary,
            "prompt": self.prompt,
            "options": self.options,
            "minutes": self.minutes,
            "xp": self.xp,
        }

    def evaluate(self, answer):
        if type(answer) is not int or not 0 <= answer < len(self.options):
            abort(400, description="Escolha uma das respostas disponíveis.")
        correct = answer == self.correct_option
        return {
            "correct": correct,
            "feedback": self.explanation if correct else self.hint,
            "xp": self.xp if correct else 0,
        }


def current_day():
    return datetime.now(CAMPUS_ZONE).date()


def daily_challenge(day):
    rows = (
        get_db()
        .execute(
            """
        SELECT id, subject, title, summary, prompt, options, correct_option,
               hint, explanation, minutes, xp
        FROM challenges WHERE available_from <= %s
        ORDER BY position
        """,
            (day,),
        )
        .fetchall()
    )
    if not rows:
        abort(503, description="Ainda não há desafios disponíveis.")
    index = (day - ROTATION_START).days % len(rows)
    return Challenge(**rows[index])


@api.get("/health")
def health():
    get_db().execute("SELECT 1 FROM challenges LIMIT 1")
    return jsonify(status="ok")


@api.get("/challenges/today")
def today():
    day = current_day()
    return jsonify(daily_challenge(day).for_day(day))


@api.post("/challenges/today/answer")
def answer_today():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or set(payload) != {"id", "date", "answer"}:
        abort(400, description="Resposta incompleta. Abra o desafio e tente novamente.")
    day = current_day()
    challenge = daily_challenge(day)
    if payload["date"] != day.isoformat() or payload["id"] != challenge.id:
        abort(
            409, description="Um novo desafio está disponível. Abra o desafio de hoje."
        )
    return jsonify(challenge.evaluate(payload["answer"]))
