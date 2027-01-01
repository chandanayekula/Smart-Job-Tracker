from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.interview import InterviewStatus


class InterviewBase(BaseModel):
    application_id: int = Field(..., gt=0)
    interview_date: datetime
    interview_type: str = Field(..., min_length=1, max_length=80)
    round_number: int = Field(default=1, ge=1, le=20)
    meeting_link: str | None = Field(default=None, max_length=500)
    feedback: str | None = None
    status: InterviewStatus = InterviewStatus.SCHEDULED

    @field_validator("interview_type")
    @classmethod
    def strip_interview_type(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Interview type cannot be empty.")
        return cleaned

    @field_validator("meeting_link", "feedback")
    @classmethod
    def strip_optional(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class InterviewCreate(InterviewBase):
    pass


class InterviewUpdate(BaseModel):
    application_id: int | None = Field(default=None, gt=0)
    interview_date: datetime | None = None
    interview_type: str | None = Field(default=None, min_length=1, max_length=80)
    round_number: int | None = Field(default=None, ge=1, le=20)
    meeting_link: str | None = Field(default=None, max_length=500)
    feedback: str | None = None
    status: InterviewStatus | None = None

    @field_validator("interview_type")
    @classmethod
    def strip_interview_type(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Interview type cannot be empty.")
        return cleaned


class InterviewResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    application_id: int
    interview_date: datetime
    interview_type: str
    round_number: int
    meeting_link: str | None
    feedback: str | None
    status: str
    created_at: datetime
    updated_at: datetime
    company_name: str | None = None
    job_title: str | None = None
