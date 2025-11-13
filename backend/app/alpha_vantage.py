import os
import httpx
from datetime import datetime, timezone
from .schemas import Quote, HistorySeries, HistoryPoint

BASE_URL = "https://www.alphavantage.co/query"
API_KEY = os.getenv("ALPHAVANTAGE_API_KEY", "")

async def fetch_global_quote(symbol: str) -> Quote:
    if not API_KEY:
        raise RuntimeError("ALPHAVANTAGE_API_KEY not set")
    params = {
        "function": "GLOBAL_QUOTE",
        "symbol": symbol,
        "apikey": API_KEY,
    }
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(BASE_URL, params=params)
        resp.raise_for_status()
        data = resp.json()
    quote = data.get("Global Quote") or data.get("GlobalQuote") or {}
    if not quote:
        raise RuntimeError(f"Invalid response from Alpha Vantage: {data}")
    price = float(quote.get("05. price") or quote.get("05. Price") or 0.0)
    change_percent_str = (quote.get("10. change percent") or "0%").strip().replace("%", "")
    try:
        change_percent = float(change_percent_str)
    except ValueError:
        change_percent = 0.0
    volume = int((quote.get("06. volume") or 0) or 0)
    ts = datetime.now(timezone.utc)
    return Quote(
        symbol=symbol.upper(),
        price=price,
        change_percent=change_percent,
        volume=volume,
        timestamp=ts,
    )


async def fetch_daily_series(symbol: str, outputsize: str = "compact") -> HistorySeries:
    if not API_KEY:
        raise RuntimeError("ALPHAVANTAGE_API_KEY not set")
    params = {
        "function": "TIME_SERIES_DAILY",
        "symbol": symbol,
        "apikey": API_KEY,
        "outputsize": outputsize,
    }
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(BASE_URL, params=params)
        resp.raise_for_status()
        data = resp.json()
    series = data.get("Time Series (Daily)") or {}
    if not series:
        raise RuntimeError(f"Invalid response from Alpha Vantage: {data}")
    points: list[HistoryPoint] = []
    for day, vals in series.items():
        try:
            points.append(HistoryPoint(
                date=day,
                open=float(vals.get("1. open", 0)),
                high=float(vals.get("2. high", 0)),
                low=float(vals.get("3. low", 0)),
                close=float(vals.get("4. close", 0)),
                volume=int(vals.get("5. volume", 0)),
            ))
        except Exception:
            continue
    # Sort ascending by date
    points.sort(key=lambda p: p.date)
    return HistorySeries(symbol=symbol.upper(), points=points)
