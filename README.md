# Smart Job Application Tracker

A full-stack, production-style SaaS web application for students and job seekers to organize job applications, schedule interviews, monitor follow-ups, avoid duplicate submissions, and analyze job search progress—built **without AI/ML** using deterministic Python logic and SQL queries.

## Problem Statement

Applying across LinkedIn, company portals, referrals, and campus drives makes it hard to track statuses, deadlines, interviews, and follow-ups manually. Spreadsheets quickly become messy and error-prone. **Smart Job Application Tracker** centralizes the entire job search workflow behind secure user accounts and clean interactive analytics.

## Features

- **Secure Authentication**: Registration, login, Argon2 password hashing (`pwdlib`), JWT access tokens (`PyJWT`), protected routes, and strict per-user data isolation.
- **Job Application Management**: Full CRUD with status tracking (`Saved`, `Applied`, `Assessment`, `Interview`, `Offered`, `Rejected`, `Accepted`, `Withdrawn`), work mode, employment type, salary, URL, deadlines, follow-up dates, and notes.
- **Interview Management**: Schedule interviews linked to applications, track round numbers, interview types, meeting links, feedback, and statuses (`Scheduled`, `Completed`, `Cancelled`, `Rescheduled`).
- **Interactive Dashboard**: Real-time KPI cards, status distribution pie chart, monthly trends bar chart, applications by company bar chart, upcoming interviews, overdue follow-ups, and interview conversion rate.
- **Smart Non-AI Features**:
  - Case-insensitive, whitespace-trimmed duplicate application detection (`409 Conflict`).
  - Overdue follow-up and upcoming 7-day deadline badges.
  - Multi-filter search, sorting (`newest` / `oldest`), pagination, and one-click CSV export.
- **Modern SaaS UI**: Responsive desktop/tablet/mobile design, collapsible sidebar, dark mode toggle, toast notifications, loading states, and delete confirmation modals.

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, Axios, React Router DOM, Recharts, Lucide React, React Hot Toast |
| **Backend** | Python 3.13, FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic v2, Alembic, PyJWT, pwdlib (Argon2), python-dotenv |
| **Database** | SQLite (local development) / PostgreSQL-ready schema |
| **Testing** | pytest, FastAPI TestClient |
| **Deployment** | Docker, Docker Compose, Vercel (frontend), Render (backend) |

## Architecture

```mermaid
flowchart LR
    U["Browser"] --> F["React + Vite + Tailwind"]
    F -->|"REST API + JWT"| B["FastAPI + Uvicorn"]
    B --> O["SQLAlchemy ORM"]
    O --> D["SQLite (dev) / PostgreSQL (prod)"]
```

See [docs/architecture.md](docs/architecture.md), [docs/database-design.md](docs/database-design.md), and [docs/api-documentation.md](docs/api-documentation.md) for full details.

## Database ER Diagram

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
        string status
        date applied_date
        date deadline
        date follow_up_date
        float expected_salary
    }
    INTERVIEWS {
        int id PK
        int application_id FK
        datetime interview_date
        string interview_type
        int round_number
        string status
    }
```

## Local Setup & Execution

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# Edit .env and set a strong random SECRET_KEY:
# python -c "import secrets; print(secrets.token_urlsafe(32))"
alembic upgrade head
uvicorn app.main:app --reload
```

- API base URL: `http://127.0.0.1:8000/api/v1`
- Swagger UI docs: `http://127.0.0.1:8000/docs`

### 2. Frontend

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

- App URL: `http://localhost:5173`

## Environment Variables

### Backend (`backend/.env.example`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | SQLAlchemy DB connection string | `sqlite:///./smart_job_tracker.db` |
| `SECRET_KEY` | Random secret used to sign JWTs | *(must override in production)* |
| `ALGORITHM` | JWT signing algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiration time | `60` |
| `CORS_ORIGINS` | Comma-separated allowed frontend URLs | `http://localhost:5173,http://127.0.0.1:5173` |

### Frontend (`frontend/.env.example`)
| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Backend REST API URL | `http://127.0.0.1:8000/api/v1` |

## Testing

Run the automated backend test suite (11 tests covering auth, password hashing, CRUD, duplicates, search/filter/pagination, CSV export, dashboard calculations, cascade deletes, and cross-user data isolation):

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

Verify the frontend production build:

```powershell
cd frontend
npm run build
```

## Docker Support

Run both services with persistent storage for the SQLite database:

```bash
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API & Swagger: `http://localhost:8000/docs`

## Deployment

### Backend (Render)
1. Push the repository to GitHub and create a new **Web Service** on Render pointing to `backend/`.
2. Set build command: `pip install -r requirements.txt`.
3. Set start command: `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
4. Add environment variables: `SECRET_KEY`, `DATABASE_URL`, and `CORS_ORIGINS` (your Vercel URL).
5. **Persistent storage note**: Render's default filesystem is ephemeral. Either attach a **Render Persistent Disk** for SQLite or switch `DATABASE_URL` to a managed **PostgreSQL** database so data persists across deploys.

### Frontend (Vercel)
1. Import the repository into Vercel and set the root directory to `frontend/`.
2. Set `VITE_API_BASE_URL` to `https://<your-render-service>.onrender.com/api/v1`.
3. `frontend/vercel.json` is already configured to rewrite SPA routes to `index.html`.

## Screenshots

*Add screenshots of the Landing Page, Dashboard, Applications Table, and Interviews Page here after deployment.*

## Future Enhancements

- Email reminders for upcoming interviews and overdue follow-ups.
- Resume/cover-letter attachment storage using object storage (e.g., S3).
- Drag-and-drop Kanban board view for application statuses.
- PostgreSQL production migration with automated CI/CD (GitHub Actions).

## License

MIT License — see [LICENSE](LICENSE).

# Smart-Job-Tracker