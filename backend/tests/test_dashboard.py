from datetime import date, datetime, timedelta, timezone


def test_dashboard_calculations_and_isolation(client, user_a_headers, user_b_headers):
    today = date.today()

    # User A: 4 apps (1 Saved, 1 Applied, 1 Interview, 1 Offered) -> 3 submitted, 2 reached interview/offer = 66.7%
    client.post(
        "/api/v1/applications",
        json={"company_name": "Co1", "job_title": "Role1", "status": "Saved"},
        headers=user_a_headers,
    )
    client.post(
        "/api/v1/applications",
        json={
            "company_name": "Co2",
            "job_title": "Role2",
            "status": "Applied",
            "follow_up_date": (today - timedelta(days=1)).isoformat(),
        },
        headers=user_a_headers,
    )
    iv_app = client.post(
        "/api/v1/applications",
        json={"company_name": "Co3", "job_title": "Role3", "status": "Interview"},
        headers=user_a_headers,
    ).json()
    client.post(
        "/api/v1/applications",
        json={"company_name": "Co3", "job_title": "Role4", "status": "Offered"},
        headers=user_a_headers,
    )

    client.post(
        "/api/v1/interviews",
        json={
            "application_id": iv_app["id"],
            "interview_date": (datetime.now(timezone.utc) + timedelta(days=2)).isoformat(),
            "interview_type": "Technical Round",
            "status": "Scheduled",
        },
        headers=user_a_headers,
    )

    summary = client.get("/api/v1/dashboard/summary", headers=user_a_headers).json()
    assert summary["total_applications"] == 4
    assert summary["active_applications"] == 3
    assert summary["upcoming_interviews"] == 1
    assert summary["offers_received"] == 1
    assert summary["rejected_applications"] == 0
    assert summary["interview_conversion_rate"] == 66.7

    status_dist = client.get("/api/v1/dashboard/status-distribution", headers=user_a_headers).json()
    assert len(status_dist) == 4

    company_dist = client.get("/api/v1/dashboard/company-distribution", headers=user_a_headers).json()
    assert company_dist[0]["company_name"] == "Co3"
    assert company_dist[0]["count"] == 2

    trends = client.get("/api/v1/dashboard/monthly-trends?months=6", headers=user_a_headers).json()
    assert len(trends) == 6
    assert trends[-1]["count"] == 4

    upcoming = client.get("/api/v1/dashboard/upcoming-interviews", headers=user_a_headers).json()
    assert len(upcoming) == 1

    follow_ups = client.get("/api/v1/dashboard/follow-ups", headers=user_a_headers).json()
    assert len(follow_ups) == 1
    assert follow_ups[0]["is_overdue"] is True

    # User B sees only zeros (strict isolation).
    summary_b = client.get("/api/v1/dashboard/summary", headers=user_b_headers).json()
    assert summary_b["total_applications"] == 0
    assert summary_b["interview_conversion_rate"] == 0.0
