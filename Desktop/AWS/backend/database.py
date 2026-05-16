from contextlib import contextmanager

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

engine = create_engine("sqlite:///music_player.db", connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine)

Base = declarative_base()


def init_db():
    """Create all tables if they do not already exist."""
    # Import models so their classes are registered on Base before create_all
    import models  # noqa: F401
    Base.metadata.create_all(engine)


@contextmanager
def get_db():
    """Yield a SQLAlchemy session and close it after use."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
