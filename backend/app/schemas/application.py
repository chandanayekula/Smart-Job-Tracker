from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.application import ApplicationStatus, EmploymentType, WorkMode


class ApplicationBase(BaseModel):
    company_name: str = Field(..., min_length=1, max_length=150)
    job_title: str = Field(..., min_length=1, max_length=150)
    location: str | None = Field(default=None, max_length=150)
    work_mode: WorkMode = WorkMode.REMOTE
    employment_type: EmploymentType = EmploymentType.FULL_TIME
    application_source: str | None = Field(default=None, max_length=100)
    job_url: str | None = Field(default=None, max_length=500)
    applied_date: date | None = None
    deadline: date | None = None
    expected_salary: float | None = Field(default=None, ge=0)
    status: ApplicationStatus = ApplicationStatus.SAVED
    follow_up_date: date | None = None
    notes: str | None = None

    @field_validator("company_name", "job_title")
    @classmethod
    def strip_required(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("This field cannot be empty.")
        return cleaned

    @field_validator("location", "application_source", "job_url", "notes")
    @classmethod
    def strip_optional(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    @field_validator("job_url")
    @classmethod
    def validate_job_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        if not (value.startswith("http://") or value.startswith("https://")):
            raise ValueError("Job URL must start with http:// or https://")
        return value


class ApplicationCreate(ApplicationBase):
    pass


class ApplicationUpdate(BaseModel):
    company_name: str | None = Field(default=None, min_length=1, max_length=150)
    job_title: str | None = Field(default=None, min_length=1, max_length=150)
    location: str | None = Field(default=None, max_length=150)
    work_mode: WorkMode | None = None
    employment_type: EmploymentType | None = None
    application_source: str | None = Field(default=None, max_length=100)
    job_url: str | None = Field(default=None, max_length=500)
    applied_date: date | None = None
    deadline: date | None = None
    expected_salary: float | None = Field(default=None, ge=0)
    status: ApplicationStatus | None = None
    follow_up_date: date | None = None
    notes: str | None = None

    @field_validator("company_name", "job_title")
    @classmethod
    def strip_non_empty(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("This field cannot be empty.")
        return cleaned

    @field_validator("job_url")
    @classmethod
    def validate_job_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            return None
        if not (cleaned.startswith("http://") or cleaned.startswith("https://")):
            raise ValueError("Job URL must start with http:// or https://")
        return cleaned


class ApplicationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    company_name: str
    job_title: str
    location: str | None
    work_mode: str
    employment_type: str
    application_source: str | None
    job_url: str | None
    applied_date: date | None
    deadline: date | None
    expected_salary: float | None
    status: str
    follow_up_date: date | None
    notes: str | None
    created_at: datetime
    updated_at: datetime
    is_overdue_follow_up: bool = False
    is_upcoming_deadline: bool = False


class PaginatedApplicationsResponse(BaseModel):
    items: list[ApplicationResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
