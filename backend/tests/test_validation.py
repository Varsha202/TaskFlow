import pytest


def test_create_task_with_valid_title_succeeds(client):
    response = client.post(
        "/api/tasks",
        json={"title": "Valid Task Title", "description": "Some details"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Valid Task Title"
    assert data["description"] == "Some details"
    assert data["status"] == "To Do"
    assert data["priority"] == "Medium"


def test_create_task_with_whitespace_title_fails(client):
    response = client.post(
        "/api/tasks",
        json={"title": "    "},
    )
    assert response.status_code == 422


def test_create_task_without_title_fails(client):
    response = client.post(
        "/api/tasks",
        json={"description": "Missing title"},
    )
    assert response.status_code == 422


def test_title_whitespace_is_trimmed(client):
    response = client.post(
        "/api/tasks",
        json={"title": "   Clean Me Up   "},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Clean Me Up"


def test_create_task_with_invalid_status_fails(client):
    response = client.post(
        "/api/tasks",
        json={"title": "Task", "status": "Finished"},
    )
    assert response.status_code == 422


def test_create_task_with_invalid_priority_fails(client):
    response = client.post(
        "/api/tasks",
        json={"title": "Task", "priority": "Urgent"},
    )
    assert response.status_code == 422
