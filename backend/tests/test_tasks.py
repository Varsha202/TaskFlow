from datetime import date, timedelta
import pytest
from app.utils.date_utils import get_current_date


def test_create_and_get_task(client):
    res = client.post(
        "/api/tasks",
        json={
            "title": "Build Architecture",
            "description": "Design modular backend",
            "status": "In Progress",
            "priority": "High",
            "due_date": "2026-12-01",
        },
    )
    assert res.status_code == 201
    task_id = res.json()["id"]

    get_res = client.get(f"/api/tasks/{task_id}")
    assert get_res.status_code == 200
    data = get_res.json()
    assert data["title"] == "Build Architecture"
    assert data["status"] == "In Progress"
    assert data["priority"] == "High"


def test_update_task_persists_status_and_fields(client):
    # Create task
    res = client.post("/api/tasks", json={"title": "Draft Proposal"})
    assert res.status_code == 201
    task_id = res.json()["id"]
    assert res.json()["status"] == "To Do"

    # Update status to Done and priority to High
    update_res = client.put(
        f"/api/tasks/{task_id}",
        json={"status": "Done", "priority": "High"},
    )
    assert update_res.status_code == 200
    updated = update_res.json()
    assert updated["status"] == "Done"
    assert updated["priority"] == "High"

    # Verify persistence via GET
    get_res = client.get(f"/api/tasks/{task_id}")
    assert get_res.status_code == 200
    assert get_res.json()["status"] == "Done"
    assert get_res.json()["priority"] == "High"


def test_delete_task_removes_from_database(client):
    res = client.post("/api/tasks", json={"title": "Temporary Task"})
    task_id = res.json()["id"]

    del_res = client.delete(f"/api/tasks/{task_id}")
    assert del_res.status_code == 200

    get_res = client.get(f"/api/tasks/{task_id}")
    assert get_res.status_code == 404


def test_nonexistent_task_returns_404(client):
    assert client.get("/api/tasks/9999").status_code == 404
    assert client.put("/api/tasks/9999", json={"title": "No"}).status_code == 404
    assert client.delete("/api/tasks/9999").status_code == 404


def test_overdue_logic_rules(client):
    today = get_current_date()
    yesterday = (today - timedelta(days=2)).isoformat()
    tomorrow = (today + timedelta(days=2)).isoformat()

    # 1. Pending task with past due date -> is_overdue MUST be True
    res1 = client.post(
        "/api/tasks",
        json={"title": "Late Task", "status": "To Do", "due_date": yesterday},
    )
    assert res1.json()["is_overdue"] is True

    # 2. In Progress task with past due date -> is_overdue MUST be True
    res2 = client.post(
        "/api/tasks",
        json={"title": "Working Late", "status": "In Progress", "due_date": yesterday},
    )
    assert res2.json()["is_overdue"] is True

    # 3. Completed task with past due date -> is_overdue MUST be False
    res3 = client.post(
        "/api/tasks",
        json={"title": "Finished Late Task", "status": "Done", "due_date": yesterday},
    )
    assert res3.json()["is_overdue"] is False

    # 4. Task with future due date -> is_overdue MUST be False
    res4 = client.post(
        "/api/tasks",
        json={"title": "Future Task", "status": "To Do", "due_date": tomorrow},
    )
    assert res4.json()["is_overdue"] is False

    # 5. Task with no due date -> is_overdue MUST be False
    res5 = client.post(
        "/api/tasks",
        json={"title": "No Due Date Task", "status": "To Do"},
    )
    assert res5.json()["is_overdue"] is False


def test_task_filters_and_search(client):
    today = get_current_date()
    past_date = (today - timedelta(days=5)).isoformat()
    future_date = (today + timedelta(days=5)).isoformat()

    client.post(
        "/api/tasks",
        json={"title": "Fix Navigation Bug", "status": "To Do", "priority": "High", "due_date": past_date},
    )
    client.post(
        "/api/tasks",
        json={"title": "Write Unit Tests", "status": "In Progress", "priority": "Medium", "due_date": future_date},
    )
    client.post(
        "/api/tasks",
        json={"title": "Deploy to Staging", "status": "Done", "priority": "High", "due_date": past_date},
    )
    client.post(
        "/api/tasks",
        json={"title": "Update Documentation", "status": "To Do", "priority": "Low"},
    )

    # Search filter
    search_res = client.get("/api/tasks?search=navigation")
    assert len(search_res.json()) == 1
    assert search_res.json()[0]["title"] == "Fix Navigation Bug"

    # Status filter
    todo_res = client.get("/api/tasks?status=To%20Do")
    assert len(todo_res.json()) == 2

    # Priority filter
    high_res = client.get("/api/tasks?priority=High")
    assert len(high_res.json()) == 2

    # Overdue filter (only Fix Navigation Bug is overdue, Deploy is Done so not overdue)
    overdue_res = client.get("/api/tasks?overdue=true")
    assert len(overdue_res.json()) == 1
    assert overdue_res.json()[0]["title"] == "Fix Navigation Bug"

    # Combined filters: status=To Do & priority=High
    combined_res = client.get("/api/tasks?status=To%20Do&priority=High")
    assert len(combined_res.json()) == 1
    assert combined_res.json()[0]["title"] == "Fix Navigation Bug"
