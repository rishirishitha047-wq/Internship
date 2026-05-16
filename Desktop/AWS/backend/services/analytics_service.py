from database import get_db
from models import HistoryEntry

EMOTIONS = ["Happy", "Sad", "Angry", "Relaxed", "Neutral"]


def get_analytics() -> dict:
    with get_db() as db:
        total_plays = db.query(HistoryEntry).count()

        emotion_distribution = {}
        for emotion in EMOTIONS:
            emotion_distribution[emotion] = db.query(HistoryEntry).filter_by(emotion=emotion).count()

        if total_plays == 0:
            most_frequent_emotion = None
        else:
            most_frequent_emotion = max(emotion_distribution, key=lambda e: emotion_distribution[e])

        return {
            "total_plays": total_plays,
            "most_frequent_emotion": most_frequent_emotion,
            "emotion_distribution": emotion_distribution,
        }
