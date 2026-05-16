from database import get_db
from models import FavoriteEntry


class DuplicateError(Exception):
    pass


def add_favorite(song_title: str, artist: str, emotion: str,
                 album: str = None, url: str = None, cover: str = None) -> dict:
    with get_db() as db:
        existing = db.query(FavoriteEntry).filter_by(song_title=song_title, artist=artist).first()
        if existing:
            raise DuplicateError(f"'{song_title}' by {artist} is already in favorites")
        entry = FavoriteEntry(song_title=song_title, artist=artist, emotion=emotion,
                              album=album, url=url, cover=cover)
        db.add(entry)
        db.commit()
        db.refresh(entry)
        return entry.to_dict()


def get_all() -> list[dict]:
    with get_db() as db:
        entries = db.query(FavoriteEntry).order_by(FavoriteEntry.created_at.desc()).all()
        return [e.to_dict() for e in entries]


def delete_by_id(id: int) -> bool:
    with get_db() as db:
        entry = db.query(FavoriteEntry).filter_by(id=id).first()
        if not entry:
            return False
        db.delete(entry)
        db.commit()
        return True
