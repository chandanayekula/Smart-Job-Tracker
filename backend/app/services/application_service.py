from datetime import date, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.application import Application, ApplicationStatus
from app.schemas.application import ApplicationResponse

TERMINAL_STATUSES = {
    ApplicationStatus.REJECTED.value,
    ApplicationStatus.ACCEPTED.value,
    ApplicationStatus.WITHDRAWN.value,
}


def find_duplicate_application(
    db: Session,
    user_id: int,
    company_name: str,
    job_title: str,
    exclude_id: int | None = None,
) -> Application | None:
    """Check if the user already has an application for the same company & title."""
    query = db.query(Application).filter(
        Application.user_id == user_id,
        func.lower(func.trim(Application.company_name)) == company_name.strip().lower(),
        func.lower(func.trim(Application.job_title)) == job_title.strip().lower(),
    )
    if exclude_id is not None:
        query = query.filter(Application.id != exclude_id)
    return query.first()


def serialize_application(app_obj: Application) -> ApplicationResponse:
    """Convert an Application ORM object to response schema with smart flags."""
    today = date.today()
    is_active = app_obj.status not in TERMINAL_STATUSES

    is_overdue_follow_up = bool(
        is_active
        and app_obj.follow_up_date is not None
        and app_obj.follow_up_date < today
    )
    is_upcoming_deadline = bool(
        is_active
        and app_obj.deadline is not None
        and today <= app_obj.deadline <= today + timedelta(days=7)
    )

    response = ApplicationResponse.model_validate(app_obj)
    response.is_overdue_follow_up = is_overdue_follow_up
    response.is_upcoming_deadline = is_upcoming_deadline
    return response
