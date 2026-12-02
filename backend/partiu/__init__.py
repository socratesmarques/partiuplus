from flask import Flask, jsonify
from psycopg import Error as DatabaseError
from werkzeug.exceptions import HTTPException

from .challenges import api
from .db import close_db, migrate_db
from .reminders import api as reminders_api
from .reminders import deliver_reminders


def create_app():
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 4096
    app.register_blueprint(api)
    app.register_blueprint(reminders_api)
    app.cli.add_command(deliver_reminders)
    app.teardown_appcontext(close_db)
    app.cli.add_command(migrate_db)

    @app.after_request
    def prevent_api_caching(response):
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.errorhandler(DatabaseError)
    def database_unavailable(_error):
        app.logger.warning("Catálogo de desafios indisponível")
        return jsonify(message="Os desafios estão indisponíveis. Tente novamente."), 503

    @app.errorhandler(HTTPException)
    def http_error(error):
        response = error.get_response()
        response.set_data(app.json.dumps({"message": error.description}))
        response.content_type = "application/json"
        return response

    return app
