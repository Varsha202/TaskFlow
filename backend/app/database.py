import os
import sqlite3
from pathlib import Path
from typing import Generator, Optional

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BACKEND_DIR / ".env")


def get_database_path() -> str:
    """Resolve the SQLite database file path."""
    override_path = os.getenv("TASKFLOW_DB_PATH")
    if override_path:
        return override_path

    raw_path = os.getenv("DATABASE_PATH", "taskflow.db").strip()
    if raw_path.startswith("sqlite:///"):
        raw_path = raw_path.replace("sqlite:///", "", 1)

    if raw_path == ":memory:":
        return raw_path

    path = Path(raw_path)
    if not path.is_absolute():
        path = (BACKEND_DIR / path).resolve()

    path.parent.mkdir(parents=True, exist_ok=True)
    return str(path)


def get_connection(db_path: Optional[str] = None) -> sqlite3.Connection:
    """Open a SQLite connection with row_factory and foreign keys enabled."""
    target_path = db_path or get_database_path()
    conn = sqlite3.connect(target_path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def get_db() -> Generator[sqlite3.Connection, None, None]:
    """FastAPI dependency that yields a SQLite connection and closes it safely."""
    conn = get_connection()
    try:
        yield conn
    finally:
        conn.close()


def init_db(conn: Optional[sqlite3.Connection] = None) -> None:
    """Create the users and tasks tables if they do not already exist."""
    owns_connection = conn is None
    connection = conn or get_connection()
    try:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL CHECK (role IN ('TEAM_LEAD', 'TEAM_MEMBER')),
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                status TEXT NOT NULL DEFAULT 'To Do' CHECK (status IN ('To Do', 'In Progress', 'Done')),
                priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
                due_date TEXT,
                assigned_to INTEGER NOT NULL,
                created_by INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (assigned_to) REFERENCES users (id) ON DELETE CASCADE,
                FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
            CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks (assigned_to);
            CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks (status);
            """
        )
        connection.commit()
    finally:
        if owns_connection:
            connection.close()
