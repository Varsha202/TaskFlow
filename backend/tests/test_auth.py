from tests.conftest import get_auth_headers


def test_valid_login_succeeds(client, seeded_users):
    response = client.post(
        "/api/auth/login",
        json={"email": "lead@test.local", "password": "LeadPass123!"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "lead@test.local"
    assert data["user"]["role"] == "TEAM_LEAD"
    assert "password_hash" not in data["user"]


def test_invalid_password_is_rejected(client, seeded_users):
    response = client.post(
        "/api/auth/login",
        json={"email": "lead@test.local", "password": "WrongPassword!"},
    )
    assert response.status_code == 401


def test_unknown_email_is_rejected(client, seeded_users):
    response = client.post(
        "/api/auth/login",
        json={"email": "nobody@test.local", "password": "LeadPass123!"},
    )
    assert response.status_code == 401


def test_auth_me_and_logout(client, seeded_users):
    headers = get_auth_headers(client, "alpha@test.local", "MemberPass123!")
    me_resp = client.get("/api/auth/me", headers=headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "alpha@test.local"
    assert me_resp.json()["role"] == "TEAM_MEMBER"

    logout_resp = client.post("/api/auth/logout", headers=headers)
    assert logout_resp.status_code == 200


def test_unauthenticated_request_rejected(client, seeded_users):
    assert client.get("/api/tasks").status_code == 401
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/dashboard/lead").status_code == 401
    assert client.get("/api/dashboard/member").status_code == 401
