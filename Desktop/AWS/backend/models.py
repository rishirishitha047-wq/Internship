from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Integer, String

from database import Base

VALID_EMOTIONS = {"Happy", "Sad", "Angry", "Relaxed", "Neutral"}


class HistoryEntry(Base):
    __tablename__ = "history"

    id = Column(Integer, primary_key=True, autoincrement=True)
    song_title = Column(String, nullable=False)
    artist = Column(String, nullable=False)
    emotion = Column(String, nullable=False)
    timestamp = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "song_title": self.song_title,
            "artist": self.artist,
            "emotion": self.emotion,
            "timestamp": self.timestamp.isoformat() + "Z",
        }


class FavoriteEntry(Base):
    __tablename__ = "favorites"

    id = Column(Integer, primary_key=True, autoincrement=True)
    song_title = Column(String, nullable=False)
    artist = Column(String, nullable=False)
    album = Column(String, nullable=True)
    url = Column(String, nullable=True)
    cover = Column(String, nullable=True)
    emotion = Column(String, nullable=False)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "song_title": self.song_title,
            "artist": self.artist,
            "album": self.album,
            "url": self.url,
            "cover": self.cover,
            "emotion": self.emotion,
            "created_at": self.created_at.isoformat() + "Z",
        }
