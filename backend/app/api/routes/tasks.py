from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.task_schema import TaskCreate, TaskUpdate, TaskResponse
from app.services import task_service

router = APIRouter()


@router.post(
    "",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task",
)
def create_task(task_in: TaskCreate, db: Session = Depends(get_db)):
    task = task_service.create_task(db, task_in)
    return TaskResponse.from_orm_with_overdue(task)


@router.get(
    "",
    response_model=List[TaskResponse],
    summary="Retrieve all tasks with optional search and filters",
)
def get_tasks(
    search: Optional[str] = Query(None, description="Search term for task title"),
    status: Optional[str] = Query(None, description="Filter by status (To Do, In Progress, Done)"),
    priority: Optional[str] = Query(None, description="Filter by priority (Low, Medium, High)"),
    overdue: Optional[bool] = Query(None, description="Filter by overdue status (true/false)"),
    db: Session = Depends(get_db),
):
    tasks = task_service.get_tasks(
        db, search=search, status=status, priority=priority, overdue=overdue
    )
    return [TaskResponse.from_orm_with_overdue(task) for task in tasks]


@router.get(
    "/{task_id}",
    response_model=TaskResponse,
    summary="Retrieve a single task by ID",
)
def get_task(task_id: int, db: Session = Depends(get_db)):
    task = task_service.get_task_by_id(db, task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID {task_id} not found",
        )
    return TaskResponse.from_orm_with_overdue(task)


@router.put(
    "/{task_id}",
    response_model=TaskResponse,
    summary="Update an existing task",
)
def update_task(task_id: int, task_in: TaskUpdate, db: Session = Depends(get_db)):
    updated_task = task_service.update_task(db, task_id, task_in)
    if not updated_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID {task_id} not found",
        )
    return TaskResponse.from_orm_with_overdue(updated_task)


@router.delete(
    "/{task_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a task by ID",
)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    deleted = task_service.delete_task(db, task_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID {task_id} not found",
        )
    return {"message": "Task deleted successfully", "id": task_id}
