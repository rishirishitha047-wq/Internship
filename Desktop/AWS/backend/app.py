"""
Emotion-Based Music Player — Flask Backend
==========================================
Setup:
  1. cd backend
  2. python -m venv venv && source venv/bin/activate  (Windows: venv\\Scripts\\activate)
  3. pip install -r requirements.txt
  4. python -c "import nltk; nltk.download('stopwords'); nltk.download('punkt')"
  5. cp .env.example .env  (fill in Spotify credentials if desired)
  6. python app.py

The model trains automatically on first run and is saved to backend/model/.
"""

import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

from analyzer import Analyzer
from songs import SongService
from database import init_db, get_db
from models import VALID_EMOTIONS, HistoryEntry
import services.history_service as history_service
import services.favorites_service as favorites_service
from services.favorites_service import DuplicateError
import services.analytics_service as analytics_service

load_dotenv()

app = Flask(__name__)

# Allow requests from the React dev server (configurable via env)
cors_origin = os.getenv("CORS_ORIGIN", "http://localhost:3000")
CORS(app, resources={r"/*": {"origins": cors_origin}})

# Initialize DB tables at startup
init_db()

# Initialize services at startup
analyzer = Analyzer()
analyzer.load_or_train()

song_service = SongService()

MAX_TEXT_LENGTH = 1000


# ---------------------------------------------------------------------------
# Existing routes
# ---------------------------------------------------------------------------

@app.route("/analyze", methods=["POST"])
def analyze():
    """
    POST /analyze
    Body: { "text": "I feel amazing today" }
    Response 200: { "emotion": "Happy", "confidence": 0.91, "songs": [...] }
    Response 400: { "error": "..." }
    Response 500: { "error": "..." }
    """
    data = request.get_json(silent=True)

    if not data or "text" not in data:
        return jsonify({"error": "text field is required and must not be empty"}), 400

    text = data["text"]
    if not isinstance(text, str) or not text.strip():
        return jsonify({"error": "text field is required and must not be empty"}), 400

    if len(text) > MAX_TEXT_LENGTH:
        return jsonify({"error": f"text must not exceed {MAX_TEXT_LENGTH} characters"}), 400

    try:
        result = analyzer.predict(text.strip())
        emotion = result["emotion"]

        # Determine history_emotion for biasing when history has >= 5 entries
        history_emotion = None
        try:
            with get_db() as db:
                history_count = db.query(HistoryEntry).count()
                if history_count >= 5:
                    from sqlalchemy import func
                    row = (
                        db.query(HistoryEntry.emotion, func.count(HistoryEntry.emotion).label("c"))
                        .group_by(HistoryEntry.emotion)
                        .order_by(func.count(HistoryEntry.emotion).desc())
                        .first()
                    )
                    if row:
                        history_emotion = row[0]
        except Exception as exc:
            app.logger.warning("Could not fetch history for biasing: %s", exc)

        songs = song_service.get_songs(emotion, history_emotion=history_emotion)
        return jsonify({
            "emotion": emotion,
            "confidence": result["confidence"],
            "songs": songs,
        }), 200
    except Exception as exc:
        app.logger.error("Analysis error: %s", exc)
        return jsonify({"error": "Internal server error"}), 500


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200


# ---------------------------------------------------------------------------
# History routes
# ---------------------------------------------------------------------------

@app.route("/history", methods=["POST"])
def post_history():
    data = request.get_json(silent=True) or {}
    song_title = data.get("song_title")
    artist = data.get("artist")
    emotion = data.get("emotion")

    if not song_title or not artist or not emotion:
        return jsonify({"error": "Missing required fields: song_title, artist, emotion"}), 400

    if emotion not in VALID_EMOTIONS:
        return jsonify({"error": f"emotion must be one of: {', '.join(sorted(VALID_EMOTIONS))}"}), 400

    try:
        entry = history_service.add_entry(song_title, artist, emotion)
        return jsonify(entry), 201
    except Exception as exc:
        app.logger.error("POST /history error: %s", exc)
        return jsonify({"error": "Internal server error"}), 500


@app.route("/history", methods=["GET"])
def get_history():
    try:
        entries = history_service.get_all()
        return jsonify(entries), 200
    except Exception as exc:
        app.logger.error("GET /history error: %s", exc)
        return jsonify({"error": "Internal server error"}), 500


@app.route("/history", methods=["DELETE"])
def delete_history():
    try:
        count = history_service.clear_all()
        return jsonify({"message": "History cleared", "deleted": count}), 200
    except Exception as exc:
        app.logger.error("DELETE /history error: %s", exc)
        return jsonify({"error": "Internal server error"}), 500


# ---------------------------------------------------------------------------
# Favorites routes
# ---------------------------------------------------------------------------

@app.route("/favorites", methods=["POST"])
def post_favorite():
    data = request.get_json(silent=True) or {}
    song_title = data.get("song_title")
    artist = data.get("artist")
    emotion = data.get("emotion")

    if not song_title or not artist or not emotion:
        return jsonify({"error": "Missing required fields: song_title, artist, emotion"}), 400

    try:
        entry = favorites_service.add_favorite(
            song_title=song_title,
            artist=artist,
            emotion=emotion,
            album=data.get("album"),
            url=data.get("url"),
            cover=data.get("cover"),
        )
        return jsonify(entry), 201
    except DuplicateError:
        return jsonify({"error": "Song already in favorites"}), 409
    except Exception as exc:
        app.logger.error("POST /favorites error: %s", exc)
        return jsonify({"error": "Internal server error"}), 500


@app.route("/favorites", methods=["GET"])
def get_favorites():
    try:
        entries = favorites_service.get_all()
        return jsonify(entries), 200
    except Exception as exc:
        app.logger.error("GET /favorites error: %s", exc)
        return jsonify({"error": "Internal server error"}), 500


@app.route("/favorites/<int:id>", methods=["DELETE"])
def delete_favorite(id):
    try:
        found = favorites_service.delete_by_id(id)
        if not found:
            return jsonify({"error": "Favorite not found"}), 404
        return jsonify({"message": "Favorite removed"}), 200
    except Exception as exc:
        app.logger.error("DELETE /favorites/%s error: %s", id, exc)
        return jsonify({"error": "Internal server error"}), 500


# ---------------------------------------------------------------------------
# Analytics route
# ---------------------------------------------------------------------------

@app.route("/analytics", methods=["GET"])
def get_analytics():
    try:
        data = analytics_service.get_analytics()
        return jsonify(data), 200
    except Exception as exc:
        app.logger.error("GET /analytics error: %s", exc)
        return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
