from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from app.models.task import Task
from app.schemas.task_schema import TaskCreate, TaskUpdate
from app.utils.date_utils import get_current_date


def get_tasks(
    db: Session,
    search: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    overdue: Optional[bool] = None,
) -> List[Task]:
    query = db.query(Task)
    today = get_current_date()

    # Search by title (case-insensitive)
    if search:
        search_pattern = f"%{search.strip()}%"
        query = query.filter(Task.title.ilike(search_pattern))

    # Filter by status
    if status:
        query = query.filter(Task.status == status)

    # Filter by priority
    if priority:
        query = query.filter(Task.priority == priority)

    # Filter by overdue status
    if overdue is True:
        query = query.filter(
            and_(
                Task.due_date.isnot(None),
                Task.due_date < today,
                Task.status != "Done",
            )
        )
    elif overdue is False:
        query = query.filter(
            or_(
                Task.due_date.is_(None),
                Task.due_date >= today,
                Task.status == "Done",
            )
        )

    # Order by created_at descending by default
    return query.order_by(Task.created_at.desc()).all()


def get_task_by_id(db: Session, task_id: int) -> Optional[Task]:
    return db.query(Task).filter(Task.id == task_id).first()


def create_task(db: Session, task_in: TaskCreate) -> Task:
    task = Task(
        title=task_in.title,
        description=task_in.description,
        status=task_in.status,
        priority=task_in.priority,
        due_date=task_in.due_date,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_task(db: Session, task_id: int, task_in: TaskUpdate) -> Optional[Task]:
    task = get_task_by_id(db, task_id)
    if not task:
        return None

    update_data = task_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(task, field, value)

    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task_id: int) -> bool:
    task = get_task_by_id(db, task_id)
    if not task:
        return False

    db.delete(task)
    db.commit()
    return True
