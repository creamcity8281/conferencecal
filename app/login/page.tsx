'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/Navbar'

function LoginForm() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect') || '/'
  const supabase = createClient()

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?redirect=${redirect}`,
        },
      })
      if (error) setError(error.message)
      else setMessage('Check your email for a confirmation link.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
      else window.location.href = redirect
    }

    setLoading(false)
  }

  async function handleGoogleLogin() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?redirect=${redirect}`,
      },
    })
    if (error) setError(error.message)
  }

  return (
    <div className="login-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
        <div className="logo-mark" style={{ width: 24, height: 24, borderRadius: 5 }}>
          <svg viewBox="0 0 15 15" fill="none" style={{ width: 12, height: 12 }}>
            <rect x="1" y="3" width="13" height="11" rx="2" stroke="white" strokeWidth="1.4" />
            <path d="M1 7h13" stroke="white" strokeWidth="1.4" />
            <path d="M5 1v3M10 1v3" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>ConferenceCal</span>
      </div>

      <h1>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h1>
      <p className="sub">
        {mode === 'signin'
          ? 'Sign in to submit and manage events'
          : 'Free account — submit events and save conferences'}
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <button className="btn-google" onClick={handleGoogleLogin} type="button">
        <svg width="16" height="16" viewBox="0 0 16 16">
          <path d="M15.68 8.18c0-.57-.05-1.12-.15-1.64H8v3.1h4.3a3.68 3.68 0 0 1-1.6 2.41v2h2.58c1.51-1.4 2.39-3.45 2.39-5.87z" fill="#4285F4" />
          <path d="M8 16c2.16 0 3.97-.72 5.29-1.94l-2.58-2a4.82 4.82 0 0 1-7.18-2.54H.9v2.06A8 8 0 0 0 8 16z" fill="#34A853" />
          <path d="M3.53 9.52a4.77 4.77 0 0 1 0-3.04V4.42H.9a8 8 0 0 0 0 7.16l2.63-2.06z" fill="#FBBC05" />
          <path d="M8 3.18c1.22 0 2.31.42 3.17 1.24l2.37-2.37A7.96 7.96 0 0 0 .9 4.42l2.63 2.06A4.77 4.77 0 0 1 8 3.18z" fill="#EA4335" />
        </svg>
        Continue with Google
      </button>

      <div className="divider">
        <div className="divider-line" />
        <span className="divider-text">or</span>
        <div className="divider-line" />
      </div>

      <form onSubmit={handleEmailAuth}>
        <div className="form-group">
          <label>Email address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@hospital.org"
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            required
            minLength={6}
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', marginBottom: 12 }}
          disabled={loading}
        >
          {loading ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>
      </form>

      <p style={{ fontSize: 13, color: 'var(--ink-2)', textAlign: 'center' }}>
        {mode === 'signin' ? (
          <>
            Don&apos;t have an account?{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); setMode('signup'); setError('') }}>
              Create one
            </a>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); setMode('signin'); setError('') }}>
              Sign in
            </a>
          </>
        )}
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <div className="login-page">
        <Suspense fallback={<div className="login-card"><p className="sub">Loading…</p></div>}>
          <LoginForm />
        </Suspense>
      </div>
    </>
  )
}
