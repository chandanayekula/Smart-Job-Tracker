# Database Design

The schema is designed for **SQLite** in local development and **PostgreSQL** in production via SQLAlchemy ORM and Alembic migrations.

## ER Diagram

```mermaid
erDiagram
    USERS ||--o{ APPLICATIONS : owns
    APPLICATIONS ||--o{ INTERVIEWS : has

    USERS {
        int id PK
        string full_name
        string email UK
        string hashed_password
        datetime created_at
        datetime updated_at
    }

    APPLICATIONS {
        int id PK
        int user_id FK
        string company_name
        string job_title
        string location
        string work_mode
        string employment_type
        string application_source
        string job_url
        date applied_date
        date deadline
        float expected_salary
        string status
        date follow_up_date
        text notes
        datetime created_at
        datetime updated_at
    }

    INTERVIEWS {
        int id PK
        int application_id FK
        datetime interview_date
        string interview_type
        int round_number
        string meeting_link
        text feedback
        string status
        datetime created_at
        datetime updated_at
    }
```

## Relationships & Integrity

- `users.id` → `applications.user_id` (`ON DELETE CASCADE`)
- `applications.id` → `interviews.application_id` (`ON DELETE CASCADE`)
- Composite index `ix_applications_user_company_title` supports fast duplicate detection.
- Composite index `ix_applications_user_status` supports fast status filtering and dashboard aggregations.
- Unique index `ix_users_email` guarantees one account per normalized email address.

## Migrating from SQLite to PostgreSQL

1. Install a PostgreSQL driver (e.g., `psycopg[binary]`).
2. Update `DATABASE_URL` in your environment:
   ```env
   DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/smart_job_tracker
   ```
3. Run Alembic migrations:
   ```bash
   alembic upgrade head
   ```
