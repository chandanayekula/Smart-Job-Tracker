from datetime import date, datetime

from pydantic import BaseModel


class DashboardSummary(BaseModel):
    total_applications: int
    active_applications: int
    upcoming_interviews: int
    offers_received: int
    rejected_applications: int
    interview_conversion_rate: float


class StatusDistributionItem(BaseModel):
    status: str
    count: int


class CompanyDistributionItem(BaseModel):
    company_name: str
    count: int


class MonthlyTrendItem(BaseModel):
    month: str
    count: int


class UpcomingInterviewItem(BaseModel):
    id: int
    application_id: int
    company_name: str
    job_title: str
    interview_date: datetime
    interview_type: str
    round_number: int
    meeting_link: str | None
    status: str


class FollowUpItem(BaseModel):
    id: int
    company_name: str
    job_title: str
    status: str
    follow_up_date: date
    is_overdue: bool
