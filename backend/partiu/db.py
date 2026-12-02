import os
from pathlib import Path

import click
import psycopg
from flask import g
from flask.cli import with_appcontext
from psycopg.rows import dict_row

MIGRATIONS = Path(__file__).with_name("migrations")
MIGRATION_LOCK = 55014963


def get_db():
    if "db" not in g:
        g.db = psycopg.connect(
            os.environ.get("DATABASE_URL", ""),
            row_factory=dict_row,
            connect_timeout=3,
        )
    return g.db


def close_db(_error):
    db = g.pop("db", None)
    if db is not None:
        db.close()


@click.command("migrate-db")
@with_appcontext
def migrate_db():
    """Aplica migrações SQL versionadas em ordem."""
    with get_db().transaction():
        get_db().execute("SELECT pg_advisory_xact_lock(%s)", (MIGRATION_LOCK,))
        get_db().execute(
            "CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY)"
        )
        applied = {
            row["version"]
            for row in get_db().execute("SELECT version FROM schema_migrations")
        }
        for migration in sorted(MIGRATIONS.glob("[0-9]*.sql")):
            if migration.stem in applied:
                continue
            get_db().execute(migration.read_text(encoding="utf-8"), prepare=False)
            get_db().execute(
                "INSERT INTO schema_migrations (version) VALUES (%s)",
                (migration.stem,),
            )
            click.echo(f"Migração aplicada: {migration.stem}")
    click.echo("Banco atualizado.")
