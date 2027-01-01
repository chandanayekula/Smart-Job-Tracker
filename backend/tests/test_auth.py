from app.core.security import verify_password
from app.models.user import User


def test_register_and_password_hashing(client, db_session):
    plain_password = "StrongPassword123!"
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Jane Doe",
            "email": "JANE@EXAMPLE.COM",
            "password": plain_password,
        },
    )
    assert res.status_code == 201
    data = res.json()
    assert data["token_type"] == "bearer"
    assert data["access_token"]
    assert data["user"]["email"] == "jane@example.com"
    assert "hashed_password" not in data["user"]

    # Password in DB must be hashed, never plain text.
    user_in_db = db_session.query(User).filter(User.email == "jane@example.com").first()
    assert user_in_db is not None
    assert user_in_db.hashed_password != plain_password
    assert verify_password(plain_password, user_in_db.hashed_password)


def test_register_duplicate_email(client, user_a_headers):
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Another Alice",
            "email": "alice@example.com",
            "password": "Password123!",
        },
    )
    assert res.status_code == 409


def test_login_success_and_invalid_password(client, user_a_headers):
    ok = client.post(
        "/api/v1/auth/login",
        json={"email": "alice@example.com", "password": "Password123!"},
    )
    assert ok.status_code == 200
    assert ok.json()["access_token"]

    bad = client.post(
        "/api/v1/auth/login",
        json={"email": "alice@example.com", "password": "WrongPassword!"},
    )
    assert bad.status_code == 401


def test_protected_me_endpoint(client, user_a_headers):
    unauth = client.get("/api/v1/auth/me")
    assert unauth.status_code == 401

    invalid = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid.token.here"},
    )
    assert invalid.status_code == 401

    me = client.get("/api/v1/auth/me", headers=user_a_headers)
    assert me.status_code == 200
    assert me.json()["email"] == "alice@example.com"
