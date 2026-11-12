from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.schemas.task_schema import DashboardStatsResponse
from app.services import dashboard_service

router = APIRouter()


@router.get(
    "/stats",
    response_model=DashboardStatsResponse,
    summary="Retrieve aggregated dashboard statistics",
)
def get_dashboard_stats(db: Session = Depends(get_db)):
    stats = dashboard_service.get_dashboard_stats(db)
    return stats
