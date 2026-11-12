from datetime import date, timedelta
from app.utils.date_utils import get_current_date


def test_dashboard_stats_empty(client):
    res = client.get("/api/dashboard/stats")
    assert res.status_code == 200
    data = res.json()
    assert data["total_tasks"] == 0
    assert data["todo_tasks"] == 0
    assert data["in_progress_tasks"] == 0
    assert data["completed_tasks"] == 0
    assert data["overdue_tasks"] == 0
    assert data["high_priority_tasks"] == 0
    assert data["completion_percentage"] == 0.0
    assert len(data["recent_tasks"]) == 0
    assert len(data["upcoming_tasks"]) == 0


def test_dashboard_stats_matches_database_records(client):
    today = get_current_date()
    yesterday = (today - timedelta(days=1)).isoformat()
    future1 = (today + timedelta(days=2)).isoformat()
    future2 = (today + timedelta(days=5)).isoformat()

    # 1. Overdue high-priority To Do
    client.post(
        "/api/tasks",
        json={"title": "Fix server crash", "status": "To Do", "priority": "High", "due_date": yesterday},
    )
    # 2. Upcoming medium-priority In Progress
    client.post(
        "/api/tasks",
        json={"title": "Implement auth", "status": "In Progress", "priority": "Medium", "due_date": future1},
    )
    # 3. Completed low-priority Done (past due date shouldn't count as overdue)
    client.post(
        "/api/tasks",
        json={"title": "Setup repository", "status": "Done", "priority": "Low", "due_date": yesterday},
    )
    # 4. Upcoming high-priority To Do
    client.post(
        "/api/tasks",
        json={"title": "Design landing page", "status": "To Do", "priority": "High", "due_date": future2},
    )

    res = client.get("/api/dashboard/stats")
    assert res.status_code == 200
    data = res.json()

    assert data["total_tasks"] == 4
    assert data["todo_tasks"] == 2
    assert data["in_progress_tasks"] == 1
    assert data["completed_tasks"] == 1
    assert data["overdue_tasks"] == 1  # Only "Fix server crash"
    assert data["high_priority_tasks"] == 2  # "Fix server crash" and "Design landing page"
    assert data["completion_percentage"] == 25.0  # 1 out of 4 is 25.0%

    # Status distribution
    status_map = {item["name"]: item["value"] for item in data["status_distribution"]}
    assert status_map["To Do"] == 2
    assert status_map["In Progress"] == 1
    assert status_map["Done"] == 1

    # Priority distribution
    prio_map = {item["name"]: item["value"] for item in data["priority_distribution"]}
    assert prio_map["High"] == 2
    assert prio_map["Medium"] == 1
    assert prio_map["Low"] == 1

    # Recent tasks should have all 4
    assert len(data["recent_tasks"]) == 4

    # Upcoming tasks should have incomplete tasks with future due date (future1 and future2)
    assert len(data["upcoming_tasks"]) == 2
    assert data["upcoming_tasks"][0]["title"] == "Implement auth"
    assert data["upcoming_tasks"][1]["title"] == "Design landing page"
