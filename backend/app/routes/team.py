import sqlite3
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.auth import hash_password, require_team_lead
from app.database import get_db
from app.models import (
    create_user,
    get_member_tasks_detail,
    get_team_members,
    get_team_overview,
    get_user_by_email,
)
from app.schemas import (
    MemberCreate,
    MemberOverviewItem,
    MemberTasksDetailResponse,
    UserResponse,
)

router = APIRouter()


@router.get("/members", response_model=List[UserResponse], summary="List all team members")
def list_members(
    _: Dict[str, Any] = Depends(require_team_lead),
    conn: sqlite3.Connection = Depends(get_db),
):
    return get_team_members(conn)


@router.post(
    "/members",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new team member account",
)
def add_member(
    member_in: MemberCreate,
    _: Dict[str, Any] = Depends(require_team_lead),
    conn: sqlite3.Connection = Depends(get_db),
):
    existing = get_user_by_email(conn, member_in.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email already exists.",
        )

    password_hash = hash_password(member_in.password)
    return create_user(
        conn=conn,
        name=member_in.name,
        email=member_in.email,
        password_hash=password_hash,
        role="TEAM_MEMBER",
    )


@router.get(
    "/overview",
    response_model=List[MemberOverviewItem],
    summary="Get team overview with per-member task counts",
)
def team_overview(
    _: Dict[str, Any] = Depends(require_team_lead),
    conn: sqlite3.Connection = Depends(get_db),
):
    return get_team_overview(conn)


@router.get(
    "/members/{member_id}/tasks",
    response_model=MemberTasksDetailResponse,
    summary="Get complete task flow for a specific team member",
)
def member_tasks(
    member_id: int,
    status_filter: Optional[str] = Query(None, alias="status"),
    priority: Optional[str] = Query(None),
    due_date: Optional[str] = Query(None),
    overdue: Optional[bool] = Query(None),
    search: Optional[str] = Query(None),
    _: Dict[str, Any] = Depends(require_team_lead),
    conn: sqlite3.Connection = Depends(get_db),
):
    detail = get_member_tasks_detail(
        conn=conn,
        member_id=member_id,
        status=status_filter,
        priority=priority,
        due_date=due_date,
        overdue=overdue,
        search=search,
    )
    if not detail:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Team member with ID {member_id} not found.",
        )
    return detail
