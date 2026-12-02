import os
import tempfile
import pytest
from fastapi.testclient import TestClient

from app.auth import hash_password
from app.database import get_connection, init_db
from app.main import app
from app.models import create_user


@pytest.fixture(scope="function")
def temp_db_path():
    """Provide an isolated temporary SQLite database file per test."""
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    os.environ["TASKFLOW_DB_PATH"] = path
    init_db()
    yield path
    os.environ.pop("TASKFLOW_DB_PATH", None)
    if os.path.exists(path):
        os.remove(path)


@pytest.fixture(scope="function")
def client(temp_db_path):
    """FastAPI TestClient backed by the isolated temporary SQLite database."""
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(scope="function")
def seeded_users(temp_db_path):
    """Create a Team Lead and two Team Members in the temporary database."""
    conn = get_connection(temp_db_path)
    try:
        lead = create_user(
            conn,
            name="Lead User",
            email="lead@test.local",
            password_hash=hash_password("LeadPass123!"),
            role="TEAM_LEAD",
        )
        member_a = create_user(
            conn,
            name="Member Alpha",
            email="alpha@test.local",
            password_hash=hash_password("MemberPass123!"),
            role="TEAM_MEMBER",
        )
        member_b = create_user(
            conn,
            name="Member Beta",
            email="beta@test.local",
            password_hash=hash_password("MemberPass123!"),
            role="TEAM_MEMBER",
        )
        return {"lead": lead, "member_a": member_a, "member_b": member_b}
    finally:
        conn.close()


def get_auth_headers(client: TestClient, email: str, password: str) -> dict:
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
