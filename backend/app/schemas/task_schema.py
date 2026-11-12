from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator, ConfigDict
from app.utils.date_utils import calculate_is_overdue

VALID_STATUSES = {"To Do", "In Progress", "Done"}
VALID_PRIORITIES = {"Low", "Medium", "High"}


class TaskBase(BaseModel):
    title: str = Field(..., description="Task title")
    description: Optional[str] = Field(None, description="Detailed task description")
    status: str = Field(default="To Do", description="Task status")
    priority: str = Field(default="Medium", description="Task priority")
    due_date: Optional[date] = Field(None, description="Due date (YYYY-MM-DD)")

    @field_validator("title", mode="before")
    @classmethod
    def validate_and_strip_title(cls, v: str) -> str:
        if v is None:
            raise ValueError("Task title is required.")
        if not isinstance(v, str):
            v = str(v)
        stripped = v.strip()
        if not stripped:
            raise ValueError("Task title cannot be empty or contain only whitespace.")
        return stripped

    @field_validator("description", mode="before")
    @classmethod
    def strip_description(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        if isinstance(v, str):
            stripped = v.strip()
            return stripped if stripped else None
        return v

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        if v not in VALID_STATUSES:
            raise ValueError(f"Invalid status '{v}'. Status must be one of: {', '.join(sorted(VALID_STATUSES))}.")
        return v

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: str) -> str:
        if v not in VALID_PRIORITIES:
            raise ValueError(f"Invalid priority '{v}'. Priority must be one of: {', '.join(sorted(VALID_PRIORITIES))}.")
        return v


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[date] = None

    @field_validator("title", mode="before")
    @classmethod
    def validate_update_title(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        if not isinstance(v, str):
            v = str(v)
        stripped = v.strip()
        if not stripped:
            raise ValueError("Task title cannot be empty or contain only whitespace.")
        return stripped

    @field_validator("description", mode="before")
    @classmethod
    def strip_update_description(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        if isinstance(v, str):
            stripped = v.strip()
            return stripped if stripped else None
        return v

    @field_validator("status")
    @classmethod
    def validate_update_status(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in VALID_STATUSES:
            raise ValueError(f"Invalid status '{v}'. Status must be one of: {', '.join(sorted(VALID_STATUSES))}.")
        return v

    @field_validator("priority")
    @classmethod
    def validate_update_priority(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in VALID_PRIORITIES:
            raise ValueError(f"Invalid priority '{v}'. Priority must be one of: {', '.join(sorted(VALID_PRIORITIES))}.")
        return v


class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    status: str
    priority: str
    due_date: Optional[date] = None
    is_overdue: bool = False
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @classmethod
    def from_orm_with_overdue(cls, task) -> "TaskResponse":
        return cls(
            id=task.id,
            title=task.title,
            description=task.description,
            status=task.status,
            priority=task.priority,
            due_date=task.due_date,
            is_overdue=calculate_is_overdue(task.due_date, task.status),
            created_at=task.created_at,
            updated_at=task.updated_at,
        )


class ChartItem(BaseModel):
    name: str
    value: int
    color: Optional[str] = None


class DashboardStatsResponse(BaseModel):
    total_tasks: int
    todo_tasks: int
    in_progress_tasks: int
    completed_tasks: int
    overdue_tasks: int
    high_priority_tasks: int
    completion_percentage: float
    status_distribution: List[ChartItem]
    priority_distribution: List[ChartItem]
    recent_tasks: List[TaskResponse]
    upcoming_tasks: List[TaskResponse]
