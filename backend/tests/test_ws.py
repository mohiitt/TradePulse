from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_ws_stream(monkeypatch):
    async def fake_fetch(symbol: str):
        from app.schemas import Quote
        from datetime import datetime, timezone
        return Quote(
            symbol=symbol.upper(),
            price=100.0,
            change_percent=0.0,
            volume=1000,
            timestamp=datetime.now(timezone.utc),
        )
    monkeypatch.setattr("app.alpha_vantage.fetch_global_quote", fake_fetch)
    monkeypatch.setattr("app.main.fetch_global_quote", fake_fetch)

    # Limit messages and set interval to 0 for fast tests
    with client.websocket_connect("/ws/stock/TSLA?max=2&interval=0") as ws:
        data1 = ws.receive_json()
        data2 = ws.receive_json()
        assert data1["symbol"] == "TSLA"
        assert data2["symbol"] == "TSLA"