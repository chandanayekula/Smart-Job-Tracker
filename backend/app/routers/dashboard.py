from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.schemas.dashboard import (
    CompanyDistributionItem,
    DashboardSummary,
    FollowUpItem,
    MonthlyTrendItem,
    StatusDistributionItem,
    UpcomingInterviewItem,
)
from app.services import dashboard_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get(
    "/summary",
    response_model=DashboardSummary,
    summary="Get dashboard KPI summary metrics",
)
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DashboardSummary:
    return dashboard_service.get_dashboard_summary(db, current_user.id)


@router.get(
    "/status-distribution",
    response_model=list[StatusDistributionItem],
    summary="Get count of applications grouped by status",
)
def status_distribution(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[StatusDistributionItem]:
    return dashboard_service.get_status_distribution(db, current_user.id)


@router.get(
    "/company-distribution",
    response_model=list[CompanyDistributionItem],
    summary="Get top companies by application count",
)
def company_distribution(
    limit: int = Query(default=8, ge=1, le=20),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[CompanyDistributionItem]:
    return dashboard_service.get_company_distribution(db, current_user.id, limit=limit)


@router.get(
    "/monthly-trends",
    response_model=list[MonthlyTrendItem],
    summary="Get monthly application counts",
)
def monthly_trends(
    months: int = Query(default=6, ge=3, le=12),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[MonthlyTrendItem]:
    return dashboard_service.get_monthly_trends(db, current_user.id, months=months)


@router.get(
    "/upcoming-interviews",
    response_model=list[UpcomingInterviewItem],
    summary="Get upcoming scheduled or rescheduled interviews",
)
def upcoming_interviews(
    limit: int = Query(default=5, ge=1, le=20),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[UpcomingInterviewItem]:
    return dashboard_service.get_upcoming_interviews(db, current_user.id, limit=limit)


@router.get(
    "/follow-ups",
    response_model=list[FollowUpItem],
    summary="Get active applications with overdue or upcoming follow-up dates",
)
def follow_ups(
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[FollowUpItem]:
    return dashboard_service.get_follow_ups(db, current_user.id, limit=limit)
