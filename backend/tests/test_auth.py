"""Test per il flusso auth: registrazione, login, /me."""


def test_register_and_login(client):
    r = client.post("/api/auth/register", json={
        "email": "user@test.com",
        "username": "user1",
        "password": "password123",
    })
    assert r.status_code == 200
    data = r.json()
    assert data["email"] == "user@test.com"
    assert "hashed_password" not in data

    r = client.post("/api/auth/login", data={
        "username": "user@test.com",
        "password": "password123",
    })
    assert r.status_code == 200
    assert "access_token" in r.json()


def test_duplicate_email(client):
    payload = {"email": "dup@test.com", "username": "dup1", "password": "pw1234"}
    client.post("/api/auth/register", json=payload)
    r = client.post("/api/auth/register", json={**payload, "username": "dup2"})
    assert r.status_code == 400


def test_wrong_password(client):
    client.post("/api/auth/register", json={
        "email": "x@test.com", "username": "x1", "password": "correct"
    })
    r = client.post("/api/auth/login", data={"username": "x@test.com", "password": "wrong"})
    assert r.status_code == 401


def test_get_me(client, auth_headers):
    r = client.get("/api/auth/me", headers=auth_headers)
    assert r.status_code == 200
    assert r.json()["username"] == "testuser"


def test_correct_answer_not_in_register_response(client):
    """La risposta di registrazione non deve contenere la password hashata."""
    r = client.post("/api/auth/register", json={
        "email": "sec@test.com", "username": "sec1", "password": "supersecret"
    })
    assert "hashed_password" not in r.json()
    assert "password" not in r.json()
