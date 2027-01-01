# System Architecture

Smart Job Application Tracker uses a clean three-tier decoupled architecture.

```mermaid
flowchart LR
    U["User Browser"] --> F["Frontend (React + Vite + Tailwind CSS)"]
    F -->|"REST JSON + Bearer JWT"| B["Backend (FastAPI + Uvicorn)"]
    B --> S["Service Layer (Business Logic)"]
    S --> O["SQLAlchemy ORM"]
    O --> D["SQLite (dev) / PostgreSQL (prod)"]
```

## Layers

1. **Presentation Layer (`frontend/`)**
   - Built with React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Recharts, Lucide React, and React Hot Toast.
   - `AuthContext` manages the authenticated user and JWT token in `localStorage`.
   - `ThemeContext` manages persistent light/dark mode.
   - `ProtectedRoute` restricts dashboard, application, interview, and profile pages to authenticated users.

2. **API Layer (`backend/app/routers/`)**
   - FastAPI routers expose REST endpoints under `/api/v1`.
   - Pydantic schemas validate every incoming request and shape every outgoing response.
   - `get_current_user` dependency validates JWT tokens on all protected endpoints.

3. **Service Layer (`backend/app/services/`)**
   - `application_service.py`: case-insensitive/trimmed duplicate detection and smart follow-up/deadline flags.
   - `dashboard_service.py`: SQL-backed KPI calculations, status/company distributions, monthly trends, upcoming interviews, and follow-ups.

4. **Data Access Layer (`backend/app/models/` & `alembic/`)**
   - SQLAlchemy 2.0 ORM models with proper foreign keys, indexes, and cascade deletes.
   - Alembic manages schema migrations so local SQLite can move cleanly to PostgreSQL.
