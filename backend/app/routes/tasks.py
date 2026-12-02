import sqlite3
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.auth import get_current_user, require_team_lead
from app.database import get_db
from app.models import (
    create_task as db_create_task,
    delete_task as db_delete_task,
    get_task_by_id,
    get_tasks as db_get_tasks,
    get_user_by_id,
    update_task as db_update_task,
)
from app.schemas import TaskCreate, TaskResponse, TaskStatusUpdate, TaskUpdate

router = APIRouter()


def _validate_assignee(conn: sqlite3.Connection, user_id: int) -> None:
    assignee = get_user_by_id(conn, user_id)
    if not assignee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Assigned user with ID {user_id} was not found.",
        )
    if assignee["role"] != "TEAM_MEMBER":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tasks can only be assigned to a Team Member.",
        )


@router.post(
    "",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task and assign it to a team member",
)
def create_task(
    task_in: TaskCreate,
    current_user: Dict[str, Any] = Depends(require_team_lead),
    conn: sqlite3.Connection = Depends(get_db),
):
    _validate_assignee(conn, task_in.assigned_to)
    due_date_str = task_in.due_date.isoformat() if task_in.due_date else None
    return db_create_task(
        conn=conn,
        title=task_in.title,
        description=task_in.description,
        status=task_in.status,
        priority=task_in.priority,
        due_date=due_date_str,
        assigned_to=task_in.assigned_to,
        created_by=current_user["id"],
    )


@router.get(
    "",
    response_model=List[TaskResponse],
    summary="Retrieve tasks scoped by user role with optional filters",
)
def get_tasks(
    search: Optional[str] = Query(None, description="Search by task title"),
    status_filter: Optional[str] = Query(None, alias="status"),
    priority: Optional[str] = Query(None),
    overdue: Optional[bool] = Query(None),
    assigned_to: Optional[int] = Query(None),
    due_date: Optional[str] = Query(None),
    current_user: Dict[str, Any] = Depends(get_current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    if current_user["role"] == "TEAM_MEMBER":
        if assigned_to is not None and assigned_to != current_user["id"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. You can only view your own assigned tasks.",
            )
        scoped_assignee = current_user["id"]
    else:
        scoped_assignee = assigned_to

    return db_get_tasks(
        conn=conn,
        search=search,
        status=status_filter,
        priority=priority,
        overdue=overdue,
        assigned_to=scoped_assignee,
        due_date=due_date,
    )


@router.get(
    "/{task_id}",
    response_model=TaskResponse,
    summary="Retrieve a single task by ID",
)
def get_task(
    task_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    task = get_task_by_id(conn, task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID {task_id} not found.",
        )

    if current_user["role"] == "TEAM_MEMBER" and task["assigned_to"] != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. You cannot view another member's task.",
        )

    return task


@router.put(
    "/{task_id}",
    response_model=TaskResponse,
    summary="Update full task details (Team Lead only)",
)
def update_task(
    task_id: int,
    task_in: TaskUpdate,
    _: Dict[str, Any] = Depends(require_team_lead),
    conn: sqlite3.Connection = Depends(get_db),
):
    existing = get_task_by_id(conn, task_id)
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID {task_id} not found.",
        )

    updates = task_in.model_dump(exclude_unset=True)
    if "assigned_to" in updates:
        if updates["assigned_to"] is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Assigned member cannot be empty.",
            )
        _validate_assignee(conn, updates["assigned_to"])

    if "due_date" in updates:
        updates["due_date"] = updates["due_date"].isoformat() if updates["due_date"] else None

    return db_update_task(conn, task_id, updates)


@router.patch(
    "/{task_id}/status",
    response_model=TaskResponse,
    summary="Update task status (Team Lead or assigned Team Member)",
)
def update_task_status(
    task_id: int,
    status_in: TaskStatusUpdate,
    current_user: Dict[str, Any] = Depends(get_current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    task = get_task_by_id(conn, task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID {task_id} not found.",
        )

    if current_user["role"] == "TEAM_MEMBER" and task["assigned_to"] != current_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. You can only update the status of your own assigned tasks.",
        )

    return db_update_task(conn, task_id, {"status": status_in.status})


@router.delete(
    "/{task_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a task by ID (Team Lead only)",
)
def delete_task(
    task_id: int,
    _: Dict[str, Any] = Depends(require_team_lead),
    conn: sqlite3.Connection = Depends(get_db),
):
    deleted = db_delete_task(conn, task_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID {task_id} not found.",
        )
    return {"message": "Task deleted successfully", "id": task_id}
