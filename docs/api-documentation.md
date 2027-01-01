# API Documentation

Interactive Swagger UI is automatically served by FastAPI at `http://127.0.0.1:8000/docs` (ReDoc at `/redoc`).

Base path: `/api/v1`

## Authentication

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new user and return a JWT token |
| `POST` | `/auth/login` | Public | Authenticate user and return a JWT token |
| `GET` | `/auth/me` | Bearer JWT | Return current authenticated user profile |

## Applications

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/applications` | Bearer JWT | List applications (`search`, `status`, `work_mode`, `applied_from`, `applied_to`, `sort`, `page`, `page_size`) |
| `POST` | `/applications` | Bearer JWT | Create application (`409` on duplicate company + title) |
| `GET` | `/applications/{id}` | Bearer JWT | Get single application |
| `PUT` | `/applications/{id}` | Bearer JWT | Update application |
| `DELETE` | `/applications/{id}` | Bearer JWT | Delete application and linked interviews |
| `GET` | `/applications/export/csv` | Bearer JWT | Export all user applications as CSV |

## Interviews

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/interviews` | Bearer JWT | List interviews (`application_id`, `status`) |
| `POST` | `/interviews` | Bearer JWT | Schedule a new interview linked to an application |
| `GET` | `/interviews/{id}` | Bearer JWT | Get single interview |
| `PUT` | `/interviews/{id}` | Bearer JWT | Update interview |
| `DELETE` | `/interviews/{id}` | Bearer JWT | Delete interview |

## Dashboard

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard/summary` | Bearer JWT | KPI metrics and interview conversion rate |
| `GET` | `/dashboard/status-distribution` | Bearer JWT | Application counts grouped by status |
| `GET` | `/dashboard/company-distribution` | Bearer JWT | Top companies by application count |
| `GET` | `/dashboard/monthly-trends` | Bearer JWT | Monthly application counts (default 6 months) |
| `GET` | `/dashboard/upcoming-interviews` | Bearer JWT | Next scheduled/rescheduled interviews |
| `GET` | `/dashboard/follow-ups` | Bearer JWT | Active follow-ups with overdue indicator |

## Health

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Returns `{ "status": "ok" }` |
