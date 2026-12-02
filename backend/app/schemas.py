from datetime import date
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator

VALID_ROLES = {"TEAM_LEAD", "TEAM_MEMBER"}
VALID_STATUSES = {"To Do", "In Progress", "Done"}
VALID_PRIORITIES = {"Low", "Medium", "High"}


def _clean_email(value: str) -> str:
    if not isinstance(value, str):
        raise ValueError("Email must be a string.")
    cleaned = value.strip().lower()
    if not cleaned or "@" not in cleaned or "." not in cleaned.split("@")[-1]:
        raise ValueError("Please enter a valid email address.")
    return cleaned


class LoginRequest(BaseModel):
    email: str = Field(..., description="User email address")
    password: str = Field(..., description="User password")

    @field_validator("email", mode="before")
    @classmethod
    def validate_email(cls, v: str) -> str:
        return _clean_email(v)

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if not v:
            raise ValueError("Password is required.")
        return v


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class MemberCreate(BaseModel):
    name: str = Field(..., description="Full name of the team member")
    email: str = Field(..., description="Unique email address")
    password: str = Field(..., description="Initial password (minimum 6 characters)")

    @field_validator("name", mode="before")
    @classmethod
    def validate_name(cls, v: str) -> str:
        if not isinstance(v, str) or not v.strip():
            raise ValueError("Member name is required.")
        return v.strip()

    @field_validator("email", mode="before")
    @classmethod
    def validate_email(cls, v: str) -> str:
        return _clean_email(v)

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if not v or len(v) < 6:
            raise ValueError("Password must be at least 6 characters long.")
        return v


class TaskCreate(BaseModel):
    title: str = Field(..., description="Task title")
    description: Optional[str] = Field(None, description="Optional task description")
    status: str = Field(default="To Do", description="Task status")
    priority: str = Field(default="Medium", description="Task priority")
    due_date: Optional[date] = Field(None, description="Due date (YYYY-MM-DD)")
    assigned_to: int = Field(..., description="User ID of the assigned team member")

    @field_validator("title", mode="before")
    @classmethod
    def validate_title(cls, v: str) -> str:
        if v is None:
            raise ValueError("Task title is required.")
        stripped = str(v).strip()
        if not stripped:
            raise ValueError("Task title cannot be empty or contain only whitespace.")
        return stripped

    @field_validator("description", mode="before")
    @classmethod
    def clean_description(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        stripped = str(v).strip()
        return stripped if stripped else None

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        if v not in VALID_STATUSES:
            raise ValueError(f"Invalid status '{v}'. Must be To Do, In Progress, or Done.")
        return v

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: str) -> str:
        if v not in VALID_PRIORITIES:
            raise ValueError(f"Invalid priority '{v}'. Must be Low, Medium, or High.")
        return v


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[date] = None
    assigned_to: Optional[int] = None

    @field_validator("title", mode="before")
    @classmethod
    def validate_title(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        stripped = str(v).strip()
        if not stripped:
            raise ValueError("Task title cannot be empty or contain only whitespace.")
        return stripped

    @field_validator("description", mode="before")
    @classmethod
    def clean_description(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        stripped = str(v).strip()
        return stripped if stripped else None

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in VALID_STATUSES:
            raise ValueError(f"Invalid status '{v}'. Must be To Do, In Progress, or Done.")
        return v

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in VALID_PRIORITIES:
            raise ValueError(f"Invalid priority '{v}'. Must be Low, Medium, or High.")
        return v


class TaskStatusUpdate(BaseModel):
    status: str = Field(..., description="New task status")

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        if v not in VALID_STATUSES:
            raise ValueError(f"Invalid status '{v}'. Must be To Do, In Progress, or Done.")
        return v


class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    status: str
    priority: str
    due_date: Optional[str] = None
    assigned_to: int
    assigned_to_name: Optional[str] = None
    assigned_to_email: Optional[str] = None
    created_by: int
    created_by_name: Optional[str] = None
    is_overdue: bool = False
    created_at: str
    updated_at: str


class MemberOverviewItem(BaseModel):
    id: int
    name: str
    email: str
    created_at: str
    total_assigned: int
    todo_count: int
    in_progress_count: int
    completed_count: int
    overdue_count: int
    completion_percentage: float


class MemberTasksDetailResponse(BaseModel):
    member: UserResponse
    total_assigned: int
    todo_count: int
    in_progress_count: int
    completed_count: int
    overdue_count: int
    completion_percentage: float
    tasks: List[TaskResponse]


class ChartItem(BaseModel):
    name: str
    value: int
    color: str


class LeadDashboardResponse(BaseModel):
    total_team_members: int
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


class MemberDashboardResponse(BaseModel):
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
