from database import get_db
from models import HistoryEntry


def add_entry(song_title: str, artist: str, emotion: str) -> dict:
    with get_db() as db:
        entry = HistoryEntry(song_title=song_title, artist=artist, emotion=emotion)
        db.add(entry)
        db.commit()
        db.refresh(entry)
        return entry.to_dict()


def get_all() -> list[dict]:
    with get_db() as db:
        entries = db.query(HistoryEntry).order_by(HistoryEntry.timestamp.desc()).all()
        return [e.to_dict() for e in entries]


def clear_all() -> int:
    with get_db() as db:
        count = db.query(HistoryEntry).delete()
        db.commit()
        return count
