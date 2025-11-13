import os
import asyncio
import random
from pathlib import Path
from typing import Optional
from datetime import datetime, timezone
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi import FastAPI, Depends, HTTPException, status, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, RedirectResponse
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List, Optional
import os
from pydantic import BaseModel
from dotenv import load_dotenv, find_dotenv
from dotenv import load_dotenv, find_dotenv
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Depends, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, RedirectResponse
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from typing import List, Optional
import os
from pydantic import BaseModel
from dotenv import load_dotenv, find_dotenv
from .schemas import Quote, UserCreate, Token, WatchItemIn, WatchItemOut, HistorySeries
from .cache import TTLCache
from .alpha_vantage import fetch_global_quote, fetch_daily_series
from .db import get_db, Base, engine
from .models import User, WatchItem
from .auth import get_password_hash, verify_password, create_access_token, get_current_user, get_user_by_email

load_dotenv(find_dotenv())

app = FastAPI(title="TradePulse API")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserCreate(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

TICK_INTERVAL = float(os.getenv("TICK_INTERVAL", "3.0"))
cache = TTLCache(ttl_seconds=float(os.getenv("CACHE_TTL", "30")))

# Initialize DB tables
Base.metadata.create_all(bind=engine)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/api/auth/register", response_model=Token)
async def register(user: UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    db_user = get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user.password)
    db_user = User(email=user.email, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    # Create access token
    access_token = create_access_token(subject=user.email)
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/api/auth/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = get_user_by_email(db, email=form_data.username)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(subject=user.email)
    return {"access_token": access_token, "token_type": "bearer"}
    token = create_access_token(subject=u.email)
    return Token(access_token=token)


@app.post("/api/auth/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    token = create_access_token(subject=user.email)
    return Token(access_token=token)


# Watchlist routes
@app.get("/api/watchlist", response_model=list[WatchItemOut])
def get_watchlist(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = db.query(WatchItem).filter(WatchItem.user_id == current_user.id).all()
    return [WatchItemOut(id=i.id, symbol=i.symbol, created_at=i.created_at) for i in items]


@app.post("/api/watchlist", response_model=WatchItemOut)
def add_watch_item(body: WatchItemIn, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    symbol = body.symbol.upper()
    existing = db.query(WatchItem).filter(WatchItem.user_id == current_user.id, WatchItem.symbol == symbol).first()
    if existing:
        return WatchItemOut(id=existing.id, symbol=existing.symbol, created_at=existing.created_at)
    item = WatchItem(user_id=current_user.id, symbol=symbol)
    db.add(item)
    db.commit()
    db.refresh(item)
    return WatchItemOut(id=item.id, symbol=item.symbol, created_at=item.created_at)


@app.delete("/api/watchlist/{item_id}")
def delete_watch_item(item_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.query(WatchItem).filter(WatchItem.id == item_id, WatchItem.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    return {"ok": True}


# History endpoint
@app.get("/api/history/{symbol}", response_model=HistorySeries)
async def get_history(symbol: str, outputsize: str = "compact"):
    try:
        if not os.getenv("ALPHAVANTAGE_API_KEY"):
            raise HTTPException(
                status_code=500,
                detail="Alpha Vantage API key not configured. Please set ALPHAVANTAGE_API_KEY environment variable."
            )
        
        # Validate outputsize parameter
        if outputsize not in ["compact", "full"]:
            outputsize = "compact"
            
        return await fetch_daily_series(symbol.upper(), outputsize=outputsize)
    except HTTPException:
        raise
    except Exception as e:
        error_detail = str(e)
        if "ALPHAVANTAGE_API_KEY" in error_detail:
            raise HTTPException(
                status_code=500,
                detail=error_detail
            )
        # For other errors, return a 503 to indicate temporary service unavailability
        raise HTTPException(
            status_code=503,
            detail=f"Failed to fetch historical data: {error_detail}"
        )
        raise HTTPException(status_code=502, detail=str(e))

@app.get("/api/stock/{symbol}", response_model=Quote)
async def get_stock(symbol: str):
    symbol = symbol.upper()
    q: Optional[Quote] = cache.get(symbol)
    if q is None:
        try:
            q = await fetch_global_quote(symbol)
            cache.set(symbol, q)
        except Exception as e:
            raise HTTPException(status_code=502, detail=str(e))
    return q

@app.websocket("/ws/stock/{symbol}")
async def ws_stock(websocket: WebSocket, symbol: str):
    await websocket.accept()
    symbol = symbol.upper()
    # Query params for testing and tuning
    qp = websocket.query_params
    try:
        max_msgs = int(qp.get("max", 0))
    except (TypeError, ValueError):
        max_msgs = 0
    try:
        interval = float(qp.get("interval", TICK_INTERVAL))
    except (TypeError, ValueError):
        interval = TICK_INTERVAL
    count = 0
    try:
        base: Optional[Quote] = cache.get(symbol)
        if base is None:
            base = await fetch_global_quote(symbol)
            cache.set(symbol, base)
        current = base
        while True:
            if max_msgs and count >= max_msgs:
                break
            fresh = cache.get(symbol)
            if fresh is None:
                try:
                    fresh = await fetch_global_quote(symbol)
                    cache.set(symbol, fresh)
                except Exception:
                    fresh = current
            else:
                drift = random.uniform(-0.15, 0.15)  # +/- 0.15%
                fresh = Quote(
                    symbol=current.symbol,
                    price=round(current.price * (1 + drift / 100.0), 4),
                    change_percent=current.change_percent + drift,
                    volume=current.volume,
                    timestamp=datetime.now(timezone.utc),
                )
            current = fresh
            await websocket.send_json(current.model_dump(mode="json"))
            count += 1
            await asyncio.sleep(interval)
    except WebSocketDisconnect:
        return
    finally:
        try:
            await websocket.close()
        except Exception:
            pass

# Mount static frontend at the end so it doesn't shadow API routes
def _mount_frontend(app: FastAPI) -> None:
    dist_candidates = [
        Path(__file__).resolve().parents[2] / "frontend" / "dist",
        Path("/app/frontend_dist"),
    ]
    for p in dist_candidates:
        if p.exists():
            app.mount("/", StaticFiles(directory=str(p), html=True), name="static")
            break

_mount_frontend(app)
