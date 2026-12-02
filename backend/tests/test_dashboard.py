from datetime import timedelta
from app.models import get_current_date
from tests.conftest import get_auth_headers


def test_lead_and_member_dashboards_reflect_database_records(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    alpha_headers = get_auth_headers(client, "alpha@test.local", "MemberPass123!")
    alpha_id = seeded_users["member_a"]["id"]
    beta_id = seeded_users["member_b"]["id"]

    today = get_current_date()
    past = (today - timedelta(days=2)).isoformat()
    future = (today + timedelta(days=3)).isoformat()

    # Alpha: 1 Done (not overdue even with past due), 1 To Do overdue
    client.post(
        "/api/tasks",
        headers=lead_headers,
        json={"title": "Alpha Done", "status": "Done", "due_date": past, "assigned_to": alpha_id},
    )
    client.post(
        "/api/tasks",
        headers=lead_headers,
        json={"title": "Alpha Overdue", "status": "To Do", "priority": "High", "due_date": past, "assigned_to": alpha_id},
    )
    # Beta: 1 In Progress upcoming
    client.post(
        "/api/tasks",
        headers=lead_headers,
        json={"title": "Beta Active", "status": "In Progress", "due_date": future, "assigned_to": beta_id},
    )

    lead_stats = client.get("/api/dashboard/lead", headers=lead_headers).json()
    assert lead_stats["total_team_members"] == 2
    assert lead_stats["total_tasks"] == 3
    assert lead_stats["todo_tasks"] == 1
    assert lead_stats["in_progress_tasks"] == 1
    assert lead_stats["completed_tasks"] == 1
    assert lead_stats["overdue_tasks"] == 1
    assert lead_stats["completion_percentage"] == 33.3

    member_stats = client.get("/api/dashboard/member", headers=alpha_headers).json()
    assert member_stats["total_tasks"] == 2
    assert member_stats["todo_tasks"] == 1
    assert member_stats["completed_tasks"] == 1
    assert member_stats["overdue_tasks"] == 1
    assert member_stats["completion_percentage"] == 50.0


def test_role_dashboard_isolation(client, seeded_users):
    lead_headers = get_auth_headers(client, "lead@test.local", "LeadPass123!")
    alpha_headers = get_auth_headers(client, "alpha@test.local", "MemberPass123!")

    assert client.get("/api/dashboard/lead", headers=alpha_headers).status_code == 403
    assert client.get("/api/dashboard/member", headers=lead_headers).status_code == 403
