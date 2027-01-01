from collections import Counter
from datetime import date, datetime, timezone

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.application import Application, ApplicationStatus
from app.models.interview import Interview, InterviewStatus
from app.schemas.dashboard import (
    CompanyDistributionItem,
    DashboardSummary,
    FollowUpItem,
    MonthlyTrendItem,
    StatusDistributionItem,
    UpcomingInterviewItem,
)

ACTIVE_STATUSES = [
    ApplicationStatus.SAVED.value,
    ApplicationStatus.APPLIED.value,
    ApplicationStatus.ASSESSMENT.value,
    ApplicationStatus.INTERVIEW.value,
]

OFFER_STATUSES = [
    ApplicationStatus.OFFERED.value,
    ApplicationStatus.ACCEPTED.value,
]

INTERVIEW_REACHED_STATUSES = [
    ApplicationStatus.INTERVIEW.value,
    ApplicationStatus.OFFERED.value,
    ApplicationStatus.ACCEPTED.value,
]

TERMINAL_STATUSES = [
    ApplicationStatus.REJECTED.value,
    ApplicationStatus.ACCEPTED.value,
    ApplicationStatus.WITHDRAWN.value,
]


def get_dashboard_summary(db: Session, user_id: int) -> DashboardSummary:
    """Calculate core KPI metrics for a user's job search dashboard.

    Metric definitions:
    - total_applications: all applications owned by the user.
    - active_applications: status in (Saved, Applied, Assessment, Interview).
    - upcoming_interviews: status in (Scheduled, Rescheduled) with date >= now (UTC).
    - offers_received: status in (Offered, Accepted).
    - rejected_applications: status == Rejected.
    - interview_conversion_rate: percentage of submitted applications (status != Saved)
      that reached Interview/Offered/Accepted or have at least one interview record.
    """
    base_apps = db.query(Application).filter(Application.user_id == user_id)

    total_applications = base_apps.count()
    active_applications = base_apps.filter(
        Application.status.in_(ACTIVE_STATUSES)
    ).count()
    offers_received = base_apps.filter(
        Application.status.in_(OFFER_STATUSES)
    ).count()
    rejected_applications = base_apps.filter(
        Application.status == ApplicationStatus.REJECTED.value
    ).count()

    now_utc = datetime.now(timezone.utc)
    upcoming_interviews = (
        db.query(Interview)
        .join(Application, Interview.application_id == Application.id)
        .filter(
            Application.user_id == user_id,
            Interview.status.in_(
                [InterviewStatus.SCHEDULED.value, InterviewStatus.RESCHEDULED.value]
            ),
            Interview.interview_date >= now_utc,
        )
        .count()
    )

    submitted_count = base_apps.filter(
        Application.status != ApplicationStatus.SAVED.value
    ).count()
    if submitted_count > 0:
        reached_ids = {
            row[0]
            for row in base_apps.filter(
                Application.status.in_(INTERVIEW_REACHED_STATUSES)
            )
            .with_entities(Application.id)
            .all()
        }
        interview_app_ids = {
            row[0]
            for row in db.query(Interview.application_id)
            .join(Application, Interview.application_id == Application.id)
            .filter(
                Application.user_id == user_id,
                Application.status != ApplicationStatus.SAVED.value,
            )
            .distinct()
            .all()
        }
        converted_count = len(reached_ids | interview_app_ids)
        interview_conversion_rate = round(
            (converted_count / submitted_count) * 100, 1
        )
    else:
        interview_conversion_rate = 0.0

    return DashboardSummary(
        total_applications=total_applications,
        active_applications=active_applications,
        upcoming_interviews=upcoming_interviews,
        offers_received=offers_received,
        rejected_applications=rejected_applications,
        interview_conversion_rate=interview_conversion_rate,
    )


def get_status_distribution(
    db: Session, user_id: int
) -> list[StatusDistributionItem]:
    """Count applications grouped by status."""
    rows = (
        db.query(Application.status, func.count(Application.id))
        .filter(Application.user_id == user_id)
        .group_by(Application.status)
        .all()
    )
    counts = {status_name: count for status_name, count in rows}
    return [
        StatusDistributionItem(status=status_enum.value, count=counts.get(status_enum.value, 0))
        for status_enum in ApplicationStatus
        if counts.get(status_enum.value, 0) > 0
    ]


def get_company_distribution(
    db: Session, user_id: int, limit: int = 8
) -> list[CompanyDistributionItem]:
    """Return top companies by application count."""
    rows = (
        db.query(Application.company_name, func.count(Application.id).label("cnt"))
        .filter(Application.user_id == user_id)
        .group_by(Application.company_name)
        .order_by(func.count(Application.id).desc(), Application.company_name.asc())
        .limit(limit)
        .all()
    )
    return [
        CompanyDistributionItem(company_name=name, count=count)
        for name, count in rows
    ]


def get_monthly_trends(
    db: Session, user_id: int, months: int = 6
) -> list[MonthlyTrendItem]:
    """Count applications per month using applied_date (fallback to created_at)."""
    apps = (
        db.query(Application.applied_date, Application.created_at)
        .filter(Application.user_id == user_id)
        .all()
    )
    counter: Counter[str] = Counter()
    for applied_date, created_at in apps:
        ref_date = applied_date if applied_date is not None else created_at.date()
        month_key = ref_date.strftime("%Y-%m")
        counter[month_key] += 1

    # Always include the last N calendar months so the bar chart is continuous.
    today = date.today()
    month_keys: list[str] = []
    year, month = today.year, today.month
    for _ in range(months):
        month_keys.append(f"{year:04d}-{month:02d}")
        month -= 1
        if month == 0:
            month = 12
            year -= 1
    month_keys.reverse()

    return [
        MonthlyTrendItem(month=key, count=counter.get(key, 0))
        for key in month_keys
    ]


def get_upcoming_interviews(
    db: Session, user_id: int, limit: int = 5
) -> list[UpcomingInterviewItem]:
    """Return upcoming scheduled or rescheduled interviews ordered chronologically."""
    now_utc = datetime.now(timezone.utc)
    rows = (
        db.query(Interview, Application)
        .join(Application, Interview.application_id == Application.id)
        .filter(
            Application.user_id == user_id,
            Interview.status.in_(
                [InterviewStatus.SCHEDULED.value, InterviewStatus.RESCHEDULED.value]
            ),
            Interview.interview_date >= now_utc,
        )
        .order_by(Interview.interview_date.asc())
        .limit(limit)
        .all()
    )
    return [
        UpcomingInterviewItem(
            id=interview.id,
            application_id=application.id,
            company_name=application.company_name,
            job_title=application.job_title,
            interview_date=interview.interview_date,
            interview_type=interview.interview_type,
            round_number=interview.round_number,
            meeting_link=interview.meeting_link,
            status=interview.status,
        )
        for interview, application in rows
    ]


def get_follow_ups(
    db: Session, user_id: int, limit: int = 10
) -> list[FollowUpItem]:
    """Return active applications with follow-up dates, ordered earliest first."""
    today = date.today()
    apps = (
        db.query(Application)
        .filter(
            Application.user_id == user_id,
            Application.follow_up_date.is_not(None),
            ~Application.status.in_(TERMINAL_STATUSES),
        )
        .order_by(Application.follow_up_date.asc())
        .limit(limit)
        .all()
    )
    return [
        FollowUpItem(
            id=app_obj.id,
            company_name=app_obj.company_name,
            job_title=app_obj.job_title,
            status=app_obj.status,
            follow_up_date=app_obj.follow_up_date,
            is_overdue=app_obj.follow_up_date < today,
        )
        for app_obj in apps
    ]
