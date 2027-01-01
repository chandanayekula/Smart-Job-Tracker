from datetime import date, timedelta


def _sample_app(**overrides):
    data = {
        "company_name": "Acme Corp",
        "job_title": "Software Engineer",
        "location": "Bengaluru",
        "work_mode": "Hybrid",
        "employment_type": "Full-time",
        "application_source": "LinkedIn",
        "job_url": "https://example.com/jobs/1",
        "applied_date": date.today().isoformat(),
        "deadline": (date.today() + timedelta(days=5)).isoformat(),
        "expected_salary": 95000,
        "status": "Applied",
        "follow_up_date": (date.today() - timedelta(days=2)).isoformat(),
        "notes": "Referred by alumni",
    }
    data.update(overrides)
    return data


def test_application_crud_and_smart_flags(client, user_a_headers):
    created_res = client.post(
        "/api/v1/applications",
        json=_sample_app(),
        headers=user_a_headers,
    )
    assert created_res.status_code == 201
    created = created_res.json()
    app_id = created["id"]
    assert created["is_overdue_follow_up"] is True
    assert created["is_upcoming_deadline"] is True

    get_res = client.get(f"/api/v1/applications/{app_id}", headers=user_a_headers)
    assert get_res.status_code == 200
    assert get_res.json()["company_name"] == "Acme Corp"

    update_res = client.put(
        f"/api/v1/applications/{app_id}",
        json={"status": "Offered", "notes": "Received offer!"},
        headers=user_a_headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["status"] == "Offered"

    delete_res = client.delete(f"/api/v1/applications/{app_id}", headers=user_a_headers)
    assert delete_res.status_code == 204

    after_delete = client.get(f"/api/v1/applications/{app_id}", headers=user_a_headers)
    assert after_delete.status_code == 404


def test_duplicate_detection_is_case_insensitive_and_trimmed(client, user_a_headers):
    first = client.post(
        "/api/v1/applications",
        json=_sample_app(company_name="Google", job_title="Backend Intern"),
        headers=user_a_headers,
    )
    assert first.status_code == 201

    dup = client.post(
        "/api/v1/applications",
        json=_sample_app(company_name="  google ", job_title="backend intern  "),
        headers=user_a_headers,
    )
    assert dup.status_code == 409
    assert "Duplicate application detected" in dup.json()["detail"]


def test_search_filter_sort_and_csv_export(client, user_a_headers):
    client.post(
        "/api/v1/applications",
        json=_sample_app(company_name="Alpha Inc", job_title="Frontend Dev", work_mode="Remote", status="Saved"),
        headers=user_a_headers,
    )
    client.post(
        "/api/v1/applications",
        json=_sample_app(company_name="Beta Labs", job_title="Backend Dev", work_mode="On-site", status="Applied"),
        headers=user_a_headers,
    )

    search_res = client.get("/api/v1/applications?search=alpha", headers=user_a_headers)
    assert search_res.status_code == 200
    assert search_res.json()["total"] == 1

    filter_res = client.get("/api/v1/applications?work_mode=On-site&status=Applied", headers=user_a_headers)
    assert filter_res.status_code == 200
    assert filter_res.json()["total"] == 1
    assert filter_res.json()["items"][0]["company_name"] == "Beta Labs"

    paged = client.get("/api/v1/applications?page=1&page_size=1&sort=oldest", headers=user_a_headers)
    assert paged.status_code == 200
    assert paged.json()["total"] == 2
    assert paged.json()["total_pages"] == 2
    assert paged.json()["items"][0]["company_name"] == "Alpha Inc"

    csv_res = client.get("/api/v1/applications/export/csv", headers=user_a_headers)
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]
    assert "Alpha Inc" in csv_res.text
    assert "Beta Labs" in csv_res.text


def test_user_data_isolation(client, user_a_headers, user_b_headers):
    app_a = client.post(
        "/api/v1/applications",
        json=_sample_app(company_name="Secret Corp", job_title="Security Engineer"),
        headers=user_a_headers,
    ).json()

    # User B can create the exact same company+title for their own account.
    app_b = client.post(
        "/api/v1/applications",
        json=_sample_app(company_name="Secret Corp", job_title="Security Engineer"),
        headers=user_b_headers,
    )
    assert app_b.status_code == 201

    # User B cannot read, update, or delete User A's record.
    assert client.get(f"/api/v1/applications/{app_a['id']}", headers=user_b_headers).status_code == 404
    assert (
        client.put(
            f"/api/v1/applications/{app_a['id']}",
            json={"status": "Rejected"},
            headers=user_b_headers,
        ).status_code
        == 404
    )
    assert client.delete(f"/api/v1/applications/{app_a['id']}", headers=user_b_headers).status_code == 404
