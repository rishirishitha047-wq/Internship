"""
Song Service — returns song recommendations for a given emotion.
Tries Spotify first (if credentials are configured), falls back to local dataset.
"""

import json
import math
import os
import random

DATASET_PATH = os.path.join(os.path.dirname(__file__), "dataset", "songs.json")

# Spotify search queries per emotion
SPOTIFY_QUERIES = {
    "Happy": "happy upbeat feel good",
    "Sad": "sad emotional heartbreak",
    "Angry": "angry intense rock metal",
    "Relaxed": "relaxing calm chill ambient",
    "Neutral": "indie alternative mellow",
}


def _load_dataset() -> dict:
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def _spotify_songs(emotion: str, limit: int):
    """Attempt to fetch songs from Spotify. Returns None on any failure."""
    client_id = os.getenv("SPOTIFY_CLIENT_ID", "")
    client_secret = os.getenv("SPOTIFY_CLIENT_SECRET", "")
    if not client_id or not client_secret:
        return None
    try:
        import spotipy
        from spotipy.oauth2 import SpotifyClientCredentials

        sp = spotipy.Spotify(
            auth_manager=SpotifyClientCredentials(
                client_id=client_id,
                client_secret=client_secret,
            )
        )
        query = SPOTIFY_QUERIES.get(emotion, emotion)
        results = sp.search(q=query, type="track", limit=limit)
        tracks = results["tracks"]["items"]
        songs = []
        for t in tracks:
            songs.append({
                "title": t["name"],
                "artist": ", ".join(a["name"] for a in t["artists"]),
                "album": t["album"]["name"],
                "url": t["external_urls"].get("spotify"),
                "cover": t["album"]["images"][0]["url"] if t["album"]["images"] else None,
            })
        return songs if songs else None
    except Exception:
        return None


class SongService:
    def __init__(self):
        self._dataset = _load_dataset()

    def get_songs(self, emotion: str, limit: int = 8, history_emotion: str | None = None) -> list:
        """Return up to `limit` songs for the given emotion (5 ≤ limit ≤ 10).

        When `history_emotion` is provided and differs from `emotion`, returns a
        blended list: ≥60% from `emotion`, remainder from `history_emotion`.
        Biasing only applies to the local dataset fallback path.
        """
        limit = max(5, min(10, limit))

        # Try Spotify first — no biasing on Spotify path
        spotify_result = _spotify_songs(emotion, limit)
        if spotify_result:
            return spotify_result[:limit]

        # Local dataset path
        # Apply biasing only when history_emotion differs from emotion
        if history_emotion and history_emotion != emotion:
            detected_count = math.ceil(limit * 0.6)
            bias_count = limit - detected_count

            detected_pool = self._dataset.get(emotion, []) or self._dataset.get("Neutral", [])
            bias_pool = self._dataset.get(history_emotion, []) or self._dataset.get("Neutral", [])

            detected_songs = random.sample(detected_pool, min(detected_count, len(detected_pool)))
            bias_songs = random.sample(bias_pool, min(bias_count, len(bias_pool)))

            # Deduplicate by title
            seen_titles = {s["title"] for s in detected_songs}
            bias_songs = [s for s in bias_songs if s["title"] not in seen_titles]

            return detected_songs + bias_songs

        # No biasing — existing behavior
        pool = self._dataset.get(emotion, [])
        if not pool:
            pool = self._dataset.get("Neutral", [])
        sample = random.sample(pool, min(limit, len(pool)))
        return sample
