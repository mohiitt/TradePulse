import React from 'react'
import { setToken, clearToken } from '../api/client'

interface Props {
  onAuth: () => void
}

export default function AuthForm({ onAuth }: Props) {
  const [mode, setMode] = React.useState<'login' | 'register'>('login')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const base = (import.meta.env.VITE_BACKEND_URL as string) || 'http://localhost:8000'
      if (mode === 'register') {
        const res = await fetch(`${base}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        })
        if (!res.ok) throw new Error('Register failed')
        const data = await res.json()
        setToken(data.access_token)
        onAuth()
      } else {
        const form = new URLSearchParams()
        form.set('username', email)
        form.set('password', password)
        const res = await fetch(`${base}/api/auth/login`, { method: 'POST', body: form })
        if (!res.ok) throw new Error('Login failed')
        const data = await res.json()
        setToken(data.access_token)
        onAuth()
      }
    } catch (e: any) {
      setError(e.message || 'Unexpected error')
      clearToken()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 rounded bg-white dark:bg-gray-800 shadow">
      <h2 className="text-xl font-semibold mb-4">{mode === 'login' ? 'Login' : 'Register'}</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full border rounded px-3 py-2 bg-white dark:bg-gray-900" />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full border rounded px-3 py-2 bg-white dark:bg-gray-900" />
        {error && <div className="text-sm text-red-600">{error}</div>}
        <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white rounded py-2 disabled:opacity-60">{loading ? 'Please wait…' : (mode === 'login' ? 'Login' : 'Create account')}</button>
      </form>
      <div className="text-sm text-gray-500 mt-3">
        {mode === 'login' ? (
          <button className="underline" onClick={() => setMode('register')}>Need an account? Register</button>
        ) : (
          <button className="underline" onClick={() => setMode('login')}>Have an account? Login</button>
        )}
      </div>
    </div>
  )
}
