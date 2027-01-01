import csv
import io
import math
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.application import Application, ApplicationStatus, WorkMode
from app.models.user import User
from app.schemas.application import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationUpdate,
    PaginatedApplicationsResponse,
)
from app.services.application_service import (
    find_duplicate_application,
    serialize_application,
)

router = APIRouter(prefix="/applications", tags=["Applications"])


@router.get(
    "",
    response_model=PaginatedApplicationsResponse,
    summary="List job applications with search, filtering, sorting, and pagination",
)
def list_applications(
    search: str | None = Query(default=None, description="Search by company or job title"),
    app_status: ApplicationStatus | None = Query(default=None, alias="status"),
    work_mode: WorkMode | None = Query(default=None),
    applied_from: date | None = Query(default=None),
    applied_to: date | None = Query(default=None),
    sort: str = Query(default="newest", pattern="^(newest|oldest)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> PaginatedApplicationsResponse:
    query = db.query(Application).filter(Application.user_id == current_user.id)

    if search and search.strip():
        pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Application.company_name.ilike(pattern),
                Application.job_title.ilike(pattern),
            )
        )
    if app_status is not None:
        query = query.filter(Application.status == app_status.value)
    if work_mode is not None:
        query = query.filter(Application.work_mode == work_mode.value)
    if applied_from is not None:
        query = query.filter(Application.applied_date >= applied_from)
    if applied_to is not None:
        query = query.filter(Application.applied_date <= applied_to)

    if sort == "oldest":
        query = query.order_by(Application.created_at.asc(), Application.id.asc())
    else:
        query = query.order_by(Application.created_at.desc(), Application.id.desc())

    total = query.count()
    total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1
    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()

    return PaginatedApplicationsResponse(
        items=[serialize_application(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


# Defined BEFORE /{application_id} so "export/csv" is matched accurately.
@router.get(
    "/export/csv",
    summary="Export all user job applications as a CSV file",
)
def export_applications_csv(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> StreamingResponse:
    apps = (
        db.query(Application)
        .filter(Application.user_id == current_user.id)
        .order_by(Application.created_at.desc())
        .all()
    )

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow([
        "ID",
        "Company Name",
        "Job Title",
        "Location",
        "Work Mode",
        "Employment Type",
        "Application Source",
        "Job URL",
        "Applied Date",
        "Deadline",
        "Expected Salary",
        "Status",
        "Follow-up Date",
        "Notes",
        "Created At",
        "Updated At",
    ])
    for item in apps:
        writer.writerow([
            item.id,
            item.company_name,
            item.job_title,
            item.location or "",
            item.work_mode,
            item.employment_type,
            item.application_source or "",
            item.job_url or "",
            item.applied_date.isoformat() if item.applied_date else "",
            item.deadline.isoformat() if item.deadline else "",
            item.expected_salary if item.expected_salary is not None else "",
            item.status,
            item.follow_up_date.isoformat() if item.follow_up_date else "",
            item.notes or "",
            item.created_at.isoformat(),
            item.updated_at.isoformat(),
        ])

    buffer.seek(0)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": 'attachment; filename="job_applications.csv"'
        },
    )


@router.post(
    "",
    response_model=ApplicationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new job application (with duplicate detection)",
)
def create_application(
    app_in: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ApplicationResponse:
    duplicate = find_duplicate_application(
        db=db,
        user_id=current_user.id,
        company_name=app_in.company_name,
        job_title=app_in.job_title,
    )
    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Duplicate application detected: '{app_in.job_title}' at "
                f"'{app_in.company_name}' already exists (ID #{duplicate.id})."
            ),
        )

    new_app = Application(
        user_id=current_user.id,
        company_name=app_in.company_name,
        job_title=app_in.job_title,
        location=app_in.location,
        work_mode=app_in.work_mode.value,
        employment_type=app_in.employment_type.value,
        application_source=app_in.application_source,
        job_url=app_in.job_url,
        applied_date=app_in.applied_date,
        deadline=app_in.deadline,
        expected_salary=app_in.expected_salary,
        status=app_in.status.value,
        follow_up_date=app_in.follow_up_date,
        notes=app_in.notes,
    )
    db.add(new_app)
    db.commit()
    db.refresh(new_app)
    return serialize_application(new_app)


@router.get(
    "/{application_id}",
    response_model=ApplicationResponse,
    summary="Get a single job application by ID",
)
def get_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ApplicationResponse:
    app_obj = (
        db.query(Application)
        .filter(
            Application.id == application_id,
            Application.user_id == current_user.id,
        )
        .first()
    )
    if not app_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job application not found.",
        )
    return serialize_application(app_obj)


@router.put(
    "/{application_id}",
    response_model=ApplicationResponse,
    summary="Update an existing job application",
)
def update_application(
    application_id: int,
    app_in: ApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ApplicationResponse:
    app_obj = (
        db.query(Application)
        .filter(
            Application.id == application_id,
            Application.user_id == current_user.id,
        )
        .first()
    )
    if not app_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job application not found.",
        )

    update_data = app_in.model_dump(exclude_unset=True)
    target_company = update_data.get("company_name", app_obj.company_name)
    target_title = update_data.get("job_title", app_obj.job_title)

    duplicate = find_duplicate_application(
        db=db,
        user_id=current_user.id,
        company_name=target_company,
        job_title=target_title,
        exclude_id=app_obj.id,
    )
    if duplicate:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                f"Duplicate application detected: '{target_title}' at "
                f"'{target_company}' already exists (ID #{duplicate.id})."
            ),
        )

    for field, value in update_data.items():
        if field in {"work_mode", "employment_type", "status"} and value is not None:
            setattr(app_obj, field, value.value)
        else:
            setattr(app_obj, field, value)

    db.commit()
    db.refresh(app_obj)
    return serialize_application(app_obj)


@router.delete(
    "/{application_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a job application and its linked interviews",
)
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    app_obj = (
        db.query(Application)
        .filter(
            Application.id == application_id,
            Application.user_id == current_user.id,
        )
        .first()
    )
    if not app_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job application not found.",
        )
    db.delete(app_obj)
    db.commit()
