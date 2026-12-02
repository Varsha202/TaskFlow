from datetime import timedelta
from app.models import get_current_date
from tests.conftest import get_auth_headers


def test_team_lead_can_create_and_assign_task(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    alpha_id = seeded_users["member_a"]["id"]

    response = client.post(
        "/api/tasks",
        headers=lead_headers,
        json={
            "title": "  Prepare Sprint Demo  ",
            "description": "Finalize slides",
            "status": "To Do",
            "priority": "High",
            "assigned_to": alpha_id,
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Prepare Sprint Demo"
    assert data["assigned_to"] == alpha_id
    assert data["assigned_to_name"] == "Member Alpha"
    assert data["created_by"] == seeded_users["lead"]["id"]
    assert data["is_overdue"] is False


def test_team_member_can_update_own_task_status(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    alpha_headers = get_auth_headers(client, "alpha@test.local", "MemberPass123!")
    alpha_id = seeded_users["member_a"]["id"]

    created = client.post(
        "/api/tasks",
        headers=lead_headers,
        json={"title": "Update API docs", "assigned_to": alpha_id},
    ).json()

    patch_resp = client.patch(
        f"/api/tasks/{created['id']}/status",
        headers=alpha_headers,
        json={"status": "In Progress"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["status"] == "In Progress"

    done_resp = client.patch(
        f"/api/tasks/{created['id']}/status",
        headers=alpha_headers,
        json={"status": "Done"},
    )
    assert done_resp.status_code == 200
    assert done_resp.json()["status"] == "Done"


def test_team_lead_can_edit_and_delete_task(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    alpha_id = seeded_users["member_a"]["id"]
    beta_id = seeded_users["member_b"]["id"]

    created = client.post(
        "/api/tasks",
        headers=lead_headers,
        json={"title": "Original Task", "priority": "Low", "assigned_to": alpha_id},
    ).json()
    task_id = created["id"]

    update_resp = client.put(
        f"/api/tasks/{task_id}",
        headers=lead_headers,
        json={"title": "Reassigned Task", "priority": "High", "assigned_to": beta_id},
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["title"] == "Reassigned Task"
    assert update_resp.json()["assigned_to"] == beta_id

    del_resp = client.delete(f"/api/tasks/{task_id}", headers=lead_headers)
    assert del_resp.status_code == 200
    assert client.get(f"/api/tasks/{task_id}", headers=lead_headers).status_code == 404


def test_completed_tasks_are_not_overdue(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    alpha_headers = get_auth_headers(client, "alpha@test.local", "MemberPass123!")
    alpha_id = seeded_users["member_a"]["id"]
    past_due = (get_current_date() - timedelta(days=3)).isoformat()

    created = client.post(
        "/api/tasks",
        headers=lead_headers,
        json={
            "title": "Past due task",
            "status": "To Do",
            "priority": "High",
            "due_date": past_due,
            "assigned_to": alpha_id,
        },
    ).json()
    assert created["is_overdue"] is True

    # Marking as Done removes overdue flag
    done_resp = client.patch(
        f"/api/tasks/{created['id']}/status",
        headers=alpha_headers,
        json={"status": "Done"},
    )
    assert done_resp.status_code == 200
    assert done_resp.json()["is_overdue"] is False


def test_search_and_combined_filters(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    alpha_id = seeded_users["member_a"]["id"]
    beta_id = seeded_users["member_b"]["id"]
    past_due = (get_current_date() - timedelta(days=2)).isoformat()

    client.post(
        "/api/tasks",
        headers=lead_headers,
        json={
            "title": "Fix security bug",
            "status": "To Do",
            "priority": "High",
            "due_date": past_due,
            "assigned_to": alpha_id,
        },
    )
    client.post(
        "/api/tasks",
        headers=lead_headers,
        json={
            "title": "Fix UI alignment",
            "status": "Done",
            "priority": "Low",
            "due_date": past_due,
            "assigned_to": beta_id,
        },
    )

    resp = client.get(
        f"/api/tasks?search=fix&status=To%20Do&priority=High&overdue=true&assigned_to={alpha_id}",
        headers=lead_headers,
    )
    assert resp.status_code == 200
    tasks = resp.json()
    assert len(tasks) == 1
    assert tasks[0]["title"] == "Fix security bug"


def test_task_validation_rejects_empty_title(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    resp = client.post(
        "/api/tasks",
        headers=lead_headers,
        json={"title": "   ", "assigned_to": seeded_users["member_a"]["id"]},
    )
    assert resp.status_code == 422
