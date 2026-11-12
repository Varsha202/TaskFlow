from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from app.models.task import Task
from app.schemas.task_schema import TaskResponse, ChartItem
from app.utils.date_utils import get_current_date


def get_dashboard_stats(db: Session) -> Dict[str, Any]:
    today = get_current_date()

    # Total tasks
    total_tasks = db.query(Task).count()

    # Status counts
    todo_tasks = db.query(Task).filter(Task.status == "To Do").count()
    in_progress_tasks = db.query(Task).filter(Task.status == "In Progress").count()
    completed_tasks = db.query(Task).filter(Task.status == "Done").count()

    # Priority counts
    low_priority = db.query(Task).filter(Task.priority == "Low").count()
    medium_priority = db.query(Task).filter(Task.priority == "Medium").count()
    high_priority_tasks = db.query(Task).filter(Task.priority == "High").count()

    # Overdue tasks count (due_date < today AND status != "Done")
    overdue_tasks = (
        db.query(Task)
        .filter(
            and_(
                Task.due_date.isnot(None),
                Task.due_date < today,
                Task.status != "Done",
            )
        )
        .count()
    )

    # Completion percentage
    completion_percentage = (
        round((completed_tasks / total_tasks) * 100, 1) if total_tasks > 0 else 0.0
    )

    # Status distribution for charts
    status_distribution: List[ChartItem] = [
        ChartItem(name="To Do", value=todo_tasks, color="#64748b"),
        ChartItem(name="In Progress", value=in_progress_tasks, color="#3b82f6"),
        ChartItem(name="Done", value=completed_tasks, color="#10b981"),
    ]

    # Priority distribution for charts
    priority_distribution: List[ChartItem] = [
        ChartItem(name="Low", value=low_priority, color="#10b981"),
        ChartItem(name="Medium", value=medium_priority, color="#f59e0b"),
        ChartItem(name="High", value=high_priority_tasks, color="#ef4444"),
    ]

    # Recent tasks (most recently created 5 tasks)
    recent_tasks_query = (
        db.query(Task)
        .order_by(Task.created_at.desc())
        .limit(5)
        .all()
    )
    recent_tasks = [TaskResponse.from_orm_with_overdue(t) for t in recent_tasks_query]

    # Upcoming due dates (next 5 incomplete tasks with due_date >= today, ordered by due_date asc)
    upcoming_tasks_query = (
        db.query(Task)
        .filter(
            and_(
                Task.due_date.isnot(None),
                Task.due_date >= today,
                Task.status != "Done",
            )
        )
        .order_by(Task.due_date.asc())
        .limit(5)
        .all()
    )
    upcoming_tasks = [TaskResponse.from_orm_with_overdue(t) for t in upcoming_tasks_query]

    return {
        "total_tasks": total_tasks,
        "todo_tasks": todo_tasks,
        "in_progress_tasks": in_progress_tasks,
        "completed_tasks": completed_tasks,
        "overdue_tasks": overdue_tasks,
        "high_priority_tasks": high_priority_tasks,
        "completion_percentage": completion_percentage,
        "status_distribution": status_distribution,
        "priority_distribution": priority_distribution,
        "recent_tasks": recent_tasks,
        "upcoming_tasks": upcoming_tasks,
    }
