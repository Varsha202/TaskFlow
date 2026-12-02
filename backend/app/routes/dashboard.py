import sqlite3
from typing import Any, Dict

from fastapi import APIRouter, Depends

from app.auth import require_team_lead, require_team_member
from app.database import get_db
from app.models import get_lead_dashboard_stats, get_member_dashboard_stats
from app.schemas import LeadDashboardResponse, MemberDashboardResponse

router = APIRouter()


@router.get(
    "/lead",
    response_model=LeadDashboardResponse,
    summary="Retrieve team-wide statistics for Team Lead dashboard",
)
def get_lead_dashboard(
    _: Dict[str, Any] = Depends(require_team_lead),
    conn: sqlite3.Connection = Depends(get_db),
):
    return get_lead_dashboard_stats(conn)


@router.get(
    "/member",
    response_model=MemberDashboardResponse,
    summary="Retrieve personal task statistics for Team Member dashboard",
)
def get_member_dashboard(
    current_user: Dict[str, Any] = Depends(require_team_member),
    conn: sqlite3.Connection = Depends(get_db),
):
    return get_member_dashboard_stats(conn, current_user["id"])
