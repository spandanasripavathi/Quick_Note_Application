from datetime import datetime
from pathlib import Path
import sqlite3

from flask import Flask, jsonify, render_template, request

BASE_DIR = Path(__file__).resolve().parent
DATABASE = BASE_DIR / "notes.db"

app = Flask(__name__)


def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    with get_db_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        connection.commit()


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/api/notes")
def get_notes():
    with get_db_connection() as connection:
        rows = connection.execute(
            "SELECT id, content, created_at FROM notes ORDER BY id DESC"
        ).fetchall()
    return jsonify([dict(row) for row in rows])


@app.post("/api/notes")
def create_note():
    data = request.get_json(silent=True) or {}
    content = str(data.get("content", "")).strip()

    if not content:
        return jsonify({"error": "Please write a note before saving."}), 400
    if len(content) > 5000:
        return jsonify({"error": "Notes must be 5,000 characters or fewer."}), 400

    created_at = datetime.now().astimezone().isoformat(timespec="minutes")
    with get_db_connection() as connection:
        cursor = connection.execute(
            "INSERT INTO notes (content, created_at) VALUES (?, ?)",
            (content, created_at),
        )
        note_id = cursor.lastrowid
        connection.commit()

    return jsonify({
        "id": note_id,
        "content": content,
        "created_at": created_at
    }), 201


@app.delete("/api/notes/<int:note_id>")
def delete_note(note_id):
    with get_db_connection() as connection:
        cursor = connection.execute("DELETE FROM notes WHERE id = ?", (note_id,))
        connection.commit()
    if cursor.rowcount == 0:
        return jsonify({"error": "Note not found."}), 404
    return jsonify({"message": "Note deleted successfully."})


if __name__ == "__main__":
    initialize_database()
    app.run(debug=True)
