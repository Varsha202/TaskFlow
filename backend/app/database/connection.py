import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

# Parse SQLite database path if applicable and ensure parent directory exists
database_url = settings.DATABASE_URL

if database_url.startswith("sqlite:///"):
    sqlite_path = database_url.replace("sqlite:///", "")
    # If path starts with a leading slash (like /var/data/taskflow.db), handle appropriately
    if sqlite_path and not sqlite_path.startswith(":memory:"):
        db_file = Path(sqlite_path)
        parent_dir = db_file.parent
        if parent_dir and not parent_dir.exists():
            try:
                parent_dir.mkdir(parents=True, exist_ok=True)
            except Exception as e:
                print(f"Warning: could not create directory {parent_dir}: {e}")

connect_args = {}
if "sqlite" in database_url:
    connect_args["check_same_thread"] = False

engine = create_engine(
    database_url,
    connect_args=connect_args,
    echo=(settings.ENVIRONMENT == "development_debug"),
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    from app.models.task import Task  # ensure model is registered with Base
    Base.metadata.create_all(bind=engine)
