from pydantic import BaseModel
from datetime import datetime

class Quote(BaseModel):
    symbol: str
    price: float
    change_percent: float
    volume: int
    timestamp: datetime


class UserCreate(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class WatchItemIn(BaseModel):
    symbol: str


class WatchItemOut(BaseModel):
    id: int
    symbol: str
    created_at: datetime


class HistoryPoint(BaseModel):
    date: str
    open: float
    high: float
    low: float
    close: float
    volume: int


class HistorySeries(BaseModel):
    symbol: str
    points: list[HistoryPoint]
