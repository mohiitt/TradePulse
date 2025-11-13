from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _register_and_login(email: str = "test@example.com", password: str = "password123"):
    # First try to register
    r = client.post(
        "/api/auth/register",
        json={"email": email, "password": password},
        headers={"Content-Type": "application/json"}
    )
    
    # If registration fails with 400, it means user already exists, so try to login
    if r.status_code == 400 and "already registered" in r.json().get("detail", ""):
        r = client.post(
            "/api/auth/login",
            data={"username": email, "password": password},
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
    
    assert r.status_code == 200, f"Failed to register/login: {r.text}"
    return r.json()["access_token"]


def test_register_login_watchlist_flow(tmp_path):
    token = _register_and_login()
    headers = {"Authorization": f"Bearer {token}"}

    # Empty watchlist
    r = client.get("/api/watchlist", headers=headers)
    assert r.status_code == 200
    assert r.json() == []

    # Add symbol
    r = client.post("/api/watchlist", json={"symbol": "AAPL"}, headers=headers)
    assert r.status_code == 200
    item = r.json()
    assert item["symbol"] == "AAPL"

    # List again
    r = client.get("/api/watchlist", headers=headers)
    assert r.status_code == 200
    items = r.json()
    assert len(items) == 1

    # Delete
    item_id = items[0]["id"]
    r = client.delete(f"/api/watchlist/{item_id}", headers=headers)
    assert r.status_code == 200
    assert r.json()["ok"] is True

    # Ensure empty again
    r = client.get("/api/watchlist", headers=headers)
    assert r.status_code == 200
    assert r.json() == []
