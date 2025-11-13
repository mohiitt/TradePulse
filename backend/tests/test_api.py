from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_get_stock_monkeypatch(monkeypatch):
    async def fake_fetch(symbol: str):
        from app.schemas import Quote
        from datetime import datetime, timezone
        return Quote(
            symbol=symbol.upper(),
            price=123.45,
            change_percent=1.23,
            volume=1000,
            timestamp=datetime.now(timezone.utc),
        )
    monkeypatch.setattr("app.alpha_vantage.fetch_global_quote", fake_fetch)
    monkeypatch.setattr("app.main.fetch_global_quote", fake_fetch)

    r = client.get("/api/stock/AAPL")
    assert r.status_code == 200
    data = r.json()
    assert data["symbol"] == "AAPL"
    assert "price" in data
