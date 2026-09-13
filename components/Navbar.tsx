'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    setUser(null)
    window.location.href = '/'
  }

  return (
    <nav className="nav">
      <div className="nav-inner">
        <a href="/" className="nav-logo">
          <div className="logo-mark">
            <svg viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="1" y="3" width="13" height="11" rx="2" stroke="white" strokeWidth="1.4"/>
              <path d="M1 7h13" stroke="white" strokeWidth="1.4"/>
              <path d="M5 1v3M10 1v3" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
              <rect x="4" y="9" width="2" height="2" rx="0.5" fill="white"/>
              <rect x="7" y="9" width="2" height="2" rx="0.5" fill="white"/>
            </svg>
          </div>
          ConferenceCal
        </a>
        <div className="nav-links">
          <a href="/" className="nav-link">Browse</a>
          <a href="/submit" className="nav-link">Submit event</a>
          {user ? (
            <>
              <span className="nav-link" style={{ color: 'var(--ink-3)', fontSize: 13 }}>
                {user.email}
              </span>
              <button onClick={handleLogout} className="btn btn-ghost btn-sm">
                Log out
              </button>
            </>
          ) : (
            <a href="/login" className="btn btn-primary btn-sm">Sign in</a>
          )}
        </div>
      </div>
    </nav>
  )
}
