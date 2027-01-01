from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.application import Application
from app.models.interview import Interview, InterviewStatus
from app.models.user import User
from app.schemas.interview import InterviewCreate, InterviewResponse, InterviewUpdate

router = APIRouter(prefix="/interviews", tags=["Interviews"])


def _serialize_interview(interview: Interview, app_obj: Application) -> InterviewResponse:
    response = InterviewResponse.model_validate(interview)
    response.company_name = app_obj.company_name
    response.job_title = app_obj.job_title
    return response


@router.get(
    "",
    response_model=list[InterviewResponse],
    summary="List all interviews for the authenticated user",
)
def list_interviews(
    application_id: int | None = Query(default=None),
    interview_status: InterviewStatus | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[InterviewResponse]:
    query = (
        db.query(Interview, Application)
        .join(Application, Interview.application_id == Application.id)
        .filter(Application.user_id == current_user.id)
    )
    if application_id is not None:
        query = query.filter(Interview.application_id == application_id)
    if interview_status is not None:
        query = query.filter(Interview.status == interview_status.value)

    rows = query.order_by(Interview.interview_date.asc()).all()
    return [_serialize_interview(interview, app_obj) for interview, app_obj in rows]


@router.post(
    "",
    response_model=InterviewResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Schedule a new interview linked to an application",
)
def create_interview(
    interview_in: InterviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> InterviewResponse:
    app_obj = (
        db.query(Application)
        .filter(
            Application.id == interview_in.application_id,
            Application.user_id == current_user.id,
        )
        .first()
    )
    if not app_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Linked job application not found.",
        )

    interview = Interview(
        application_id=interview_in.application_id,
        interview_date=interview_in.interview_date,
        interview_type=interview_in.interview_type,
        round_number=interview_in.round_number,
        meeting_link=interview_in.meeting_link,
        feedback=interview_in.feedback,
        status=interview_in.status.value,
    )
    db.add(interview)
    db.commit()
    db.refresh(interview)
    return _serialize_interview(interview, app_obj)


@router.get(
    "/{interview_id}",
    response_model=InterviewResponse,
    summary="Get a single interview by ID",
)
def get_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> InterviewResponse:
    row = (
        db.query(Interview, Application)
        .join(Application, Interview.application_id == Application.id)
        .filter(
            Interview.id == interview_id,
            Application.user_id == current_user.id,
        )
        .first()
    )
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found.",
        )
    interview, app_obj = row
    return _serialize_interview(interview, app_obj)


@router.put(
    "/{interview_id}",
    response_model=InterviewResponse,
    summary="Update an existing interview",
)
def update_interview(
    interview_id: int,
    interview_in: InterviewUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> InterviewResponse:
    row = (
        db.query(Interview, Application)
        .join(Application, Interview.application_id == Application.id)
        .filter(
            Interview.id == interview_id,
            Application.user_id == current_user.id,
        )
        .first()
    )
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found.",
        )
    interview, app_obj = row

    update_data = interview_in.model_dump(exclude_unset=True)
    if "application_id" in update_data and update_data["application_id"] is not None:
        new_app = (
            db.query(Application)
            .filter(
                Application.id == update_data["application_id"],
                Application.user_id == current_user.id,
            )
            .first()
        )
        if not new_app:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Target job application not found.",
            )
        app_obj = new_app

    for field, value in update_data.items():
        if field == "status" and value is not None:
            setattr(interview, field, value.value)
        else:
            setattr(interview, field, value)

    db.commit()
    db.refresh(interview)
    return _serialize_interview(interview, app_obj)


@router.delete(
    "/{interview_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete an interview",
)
def delete_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    row = (
        db.query(Interview, Application)
        .join(Application, Interview.application_id == Application.id)
        .filter(
            Interview.id == interview_id,
            Application.user_id == current_user.id,
        )
        .first()
    )
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found.",
        )
    interview, _ = row
    db.delete(interview)
    db.commit()
