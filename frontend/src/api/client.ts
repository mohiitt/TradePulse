import type { Quote } from '../types'

type RegisterResponse = {
  access_token: string
  token_type: string
}

const BASE = (import.meta.env.VITE_BACKEND_URL as string) || 'http://localhost:8000'

const TOKEN_KEY = 'tp_token'
export function setToken(token: string) { localStorage.setItem(TOKEN_KEY, token) }
export function getToken(): string | null { return localStorage.getItem(TOKEN_KEY) }
export function clearToken() { localStorage.removeItem(TOKEN_KEY) }

function authHeaders(init?: RequestInit): RequestInit {
  const token = getToken()
  const headers = new Headers(init?.headers || {})
  if (token) headers.set('Authorization', `Bearer ${token}`)
  return { ...init, headers }
}

export async function fetchQuote(symbol: string): Promise<Quote> {
  const res = await fetch(`${BASE}/api/stock/${encodeURIComponent(symbol)}`, authHeaders())
  if (!res.ok) throw new Error(`Failed to fetch quote: ${res.status}`)
  return res.json()
}

export function connectStockWs(symbol: string): WebSocket {
  const wsBase = BASE.replace(/^http/, 'ws')
  return new WebSocket(`${wsBase}/ws/stock/${encodeURIComponent(symbol)}`)
}

// Watchlist
export async function getWatchlist(): Promise<Array<{id:number;symbol:string;created_at:string}>> {
  const res = await fetch(`${BASE}/api/watchlist`, authHeaders())
  if (!res.ok) throw new Error('watchlist failed')
  return res.json()
}

export async function addWatch(symbol: string) {
  const res = await fetch(`${BASE}/api/watchlist`, authHeaders({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symbol }),
  }))
  if (!res.ok) throw new Error('add watch failed')
  return res.json()
}

export async function deleteWatch(id: number) {
  const res = await fetch(`${BASE}/api/watchlist/${id}`, authHeaders({ method: 'DELETE' }))
  if (!res.ok) throw new Error('delete watch failed')
  return res.json()
}

export async function register(email: string, password: string): Promise<void> {
  const response = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Registration failed');
  }

  const data: RegisterResponse = await response.json();
  setToken(data.access_token);
}

export async function login(email: string, password: string): Promise<void> {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  const response = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Login failed');
  }

  const data: RegisterResponse = await response.json();
  setToken(data.access_token);
}

// History
export async function fetchHistory(symbol: string): Promise<{symbol:string;points:Array<{date:string;close:number}>}> {
  const res = await fetch(`${BASE}/api/history/${encodeURIComponent(symbol)}`, authHeaders())
  if (!res.ok) throw new Error('history failed')
  const data = await res.json()
  return { symbol: data.symbol, points: data.points.map((p: any) => ({ date: p.date, close: p.close })) }
}
