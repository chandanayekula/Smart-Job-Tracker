from datetime import datetime, timedelta, timezone


def _create_app(client, headers, company="Stripe", title="API Engineer"):
    res = client.post(
        "/api/v1/applications",
        json={"company_name": company, "job_title": title, "status": "Interview"},
        headers=headers,
    )
    assert res.status_code == 201
    return res.json()["id"]


def test_interview_crud_and_cascade_delete(client, user_a_headers):
    app_id = _create_app(client, user_a_headers)
    iv_date = (datetime.now(timezone.utc) + timedelta(days=3)).isoformat()

    created_res = client.post(
        "/api/v1/interviews",
        json={
            "application_id": app_id,
            "interview_date": iv_date,
            "interview_type": "Technical Round",
            "round_number": 1,
            "meeting_link": "https://meet.google.com/abc-defg-hij",
            "status": "Scheduled",
        },
        headers=user_a_headers,
    )
    assert created_res.status_code == 201
    iv_id = created_res.json()["id"]
    assert created_res.json()["company_name"] == "Stripe"

    list_res = client.get(f"/api/v1/interviews?application_id={app_id}", headers=user_a_headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    upd_res = client.put(
        f"/api/v1/interviews/{iv_id}",
        json={"status": "Completed", "feedback": "Strong SQL questions."},
        headers=user_a_headers,
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["status"] == "Completed"

    # Deleting the parent application cascades to its interviews.
    assert client.delete(f"/api/v1/applications/{app_id}", headers=user_a_headers).status_code == 204
    assert client.get(f"/api/v1/interviews/{iv_id}", headers=user_a_headers).status_code == 404


def test_interview_user_isolation(client, user_a_headers, user_b_headers):
    app_a = _create_app(client, user_a_headers)
    iv_date = (datetime.now(timezone.utc) + timedelta(days=1)).isoformat()

    # User B cannot schedule an interview on User A's application.
    forbidden = client.post(
        "/api/v1/interviews",
        json={
            "application_id": app_a,
            "interview_date": iv_date,
            "interview_type": "HR Round",
        },
        headers=user_b_headers,
    )
    assert forbidden.status_code == 404

    iv_a = client.post(
        "/api/v1/interviews",
        json={
            "application_id": app_a,
            "interview_date": iv_date,
            "interview_type": "HR Round",
        },
        headers=user_a_headers,
    ).json()

    assert client.get(f"/api/v1/interviews/{iv_a['id']}", headers=user_b_headers).status_code == 404
    assert client.get("/api/v1/interviews", headers=user_b_headers).json() == []
