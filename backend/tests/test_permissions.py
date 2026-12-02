from tests.conftest import get_auth_headers


def test_team_lead_can_access_team_overview(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    resp = client.get("/api/team/overview", headers=lead_headers)
    assert resp.status_code == 200
    members = resp.json()
    assert len(members) == 2
    emails = {m["email"] for m in members}
    assert emails == {"alpha@test.local", "beta@test.local"}


def test_team_member_cannot_access_team_overview(client, seeded_users):
    member_headers = get_auth_headers(client, "alpha@test.local", "MemberPass123!")
    assert client.get("/api/team/overview", headers=member_headers).status_code == 403
    assert client.get("/api/team/members", headers=member_headers).status_code == 403
    assert (
        client.get(
            f"/api/team/members/{seeded_users['member_b']['id']}/tasks",
            headers=member_headers,
        ).status_code
        == 403
    )


def test_team_member_cannot_access_another_members_tasks(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    alpha_headers = get_auth_headers(client, "alpha@test.local", "MemberPass123!")
    beta_id = seeded_users["member_b"]["id"]

    # Create a task assigned to Member Beta
    create_resp = client.post(
        "/api/tasks",
        headers=lead_headers,
        json={
            "title": "Beta private task",
            "status": "To Do",
            "priority": "High",
            "assigned_to": beta_id,
        },
    )
    assert create_resp.status_code == 201
    beta_task_id = create_resp.json()["id"]

    # Alpha cannot see Beta's task in list
    list_resp = client.get("/api/tasks", headers=alpha_headers)
    assert list_resp.status_code == 200
    assert all(t["id"] != beta_task_id for t in list_resp.json())

    # Alpha cannot query Beta's tasks by URL param
    scoped_resp = client.get(f"/api/tasks?assigned_to={beta_id}", headers=alpha_headers)
    assert scoped_resp.status_code == 403

    # Alpha cannot fetch Beta's task directly by ID
    detail_resp = client.get(f"/api/tasks/{beta_task_id}", headers=alpha_headers)
    assert detail_resp.status_code == 403

    # Alpha cannot update Beta's task status
    patch_resp = client.patch(
        f"/api/tasks/{beta_task_id}/status",
        headers=alpha_headers,
        json={"status": "Done"},
    )
    assert patch_resp.status_code == 403


def test_team_member_cannot_create_edit_full_or_delete_tasks(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    alpha_headers = get_auth_headers(client, "alpha@test.local", "MemberPass123!")
    alpha_id = seeded_users["member_a"]["id"]

    create_resp = client.post(
        "/api/tasks",
        headers=lead_headers,
        json={"title": "Alpha task", "assigned_to": alpha_id},
    )
    task_id = create_resp.json()["id"]

    # Member cannot create tasks
    assert (
        client.post(
            "/api/tasks",
            headers=alpha_headers,
            json={"title": "Unauthorized create", "assigned_to": alpha_id},
        ).status_code
        == 403
    )

    # Member cannot edit full task details via PUT
    assert (
        client.put(
            f"/api/tasks/{task_id}",
            headers=alpha_headers,
            json={"title": "Hijacked title"},
        ).status_code
        == 403
    )

    # Member cannot delete a task
    assert client.delete(f"/api/tasks/{task_id}", headers=alpha_headers).status_code == 403


def test_team_lead_can_add_member_but_member_cannot(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    alpha_headers = get_auth_headers(client, "alpha@test.local", "MemberPass123!")

    # Member blocked
    assert (
        client.post(
            "/api/team/members",
            headers=alpha_headers,
            json={"name": "New Member", "email": "new@test.local", "password": "Password123!"},
        ).status_code
        == 403
    )

    # Team Lead succeeds and new member is always TEAM_MEMBER
    resp = client.post(
        "/api/team/members",
        headers=lead_headers,
        json={"name": "New Member", "email": "new@test.local", "password": "Password123!"},
    )
    assert resp.status_code == 201
    assert resp.json()["role"] == "TEAM_MEMBER"
