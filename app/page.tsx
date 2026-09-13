'use client'

import { useEffect, useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/Navbar'
import { SPECIALTIES, locationLabel, type Conference } from '@/lib/types'

const CalendarView = dynamic(() => import('@/components/CalendarView'), { ssr: false })

function fmt(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
function mon(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short' })
}
function day(d: string) {
  return new Date(d + 'T00:00:00').getDate()
}

export default function BrowsePage() {
  const [conferences, setConferences] = useState<Conference[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [view, setView] = useState<'list' | 'calendar'>('list')
  const [search, setSearch] = useState('')
  const [specialty, setSpecialty] = useState('')
  const [role, setRole] = useState('')
  const [format, setFormat] = useState('')
  const [cmeOnly, setCmeOnly] = useState(false)

  const supabase = createClient()

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('conferences')
      .select('*')
      .eq('status', 'live')
      .order('start_date', { ascending: true })

    if (error) setError(error.message)
    setConferences((data as Conference[]) ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = conferences.filter(c => {
    const q = search.toLowerCase()
    const haystack = `${c.title} ${c.city ?? ''} ${c.country ?? ''} ${c.specialties.join(' ')}`.toLowerCase()
    return (!q || haystack.includes(q))
      && (!specialty || c.specialties.includes(specialty))
      && (!role || c.roles.includes(role))
      && (!format || c.format === format)
      && (!cmeOnly || c.offers_cme)
  })

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>Medical conferences worldwide</h1>
          <p>Search and filter {conferences.length} conference{conferences.length !== 1 ? 's' : ''} by specialty, role, and format</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="controls">
          <div className="search-box">
            <svg className="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input type="text" placeholder="Search conferences, topics, locations..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select value={role} onChange={e => setRole(e.target.value)}>
            <option value="">All roles</option>
            <option>Physician</option>
            <option>Researcher</option>
            <option>Nurse</option>
            <option>Pharmacist</option>
            <option>Medical Student</option>
            <option>Allied Health</option>
          </select>
          <select value={format} onChange={e => setFormat(e.target.value)}>
            <option value="">All formats</option>
            <option value="in-person">In-person</option>
            <option value="virtual">Virtual</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <div className="view-toggle">
            <button className={`view-btn ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}>List</button>
            <button className={`view-btn ${view === 'calendar' ? 'active' : ''}`} onClick={() => setView('calendar')}>Calendar</button>
          </div>
        </div>

        <div className="filter-bar">
          <button className={`filter-tag ${specialty === '' ? 'active' : ''}`} onClick={() => setSpecialty('')}>All specialties</button>
          {SPECIALTIES.slice(0, 12).map(s => (
            <button key={s} className={`filter-tag ${specialty === s ? 'active' : ''}`} onClick={() => setSpecialty(specialty === s ? '' : s)}>{s}</button>
          ))}
          <button className={`filter-tag ${cmeOnly ? 'active' : ''}`} onClick={() => setCmeOnly(!cmeOnly)}>CME only</button>
        </div>

        {loading ? (
          <div className="empty-state"><p>Loading conferences...</p></div>
        ) : view === 'calendar' ? (
          <CalendarView conferences={filtered} />
        ) : (
          <>
            <div className="results-meta">Showing {filtered.length} conference{filtered.length !== 1 ? 's' : ''}</div>
            {filtered.length === 0 ? (
              <div className="empty-state">
                <h3>No conferences found</h3>
                <p>Try adjusting your filters or search query.</p>
              </div>
            ) : filtered.map(c => (
              <a href={`/conference/${c.id}`} className="conf-card" key={c.id}>
                <div className="conf-date">
                  <div className="conf-month">{mon(c.start_date)}</div>
                  <div className="conf-day">{day(c.start_date)}</div>
                </div>
                <div className="conf-body">
                  <div className="conf-title">{c.title}</div>
                  <div className="conf-meta">
                    {locationLabel(c)} · {fmt(c.start_date)}{c.end_date ? ` – ${fmt(c.end_date)}` : ''}
                  </div>
                  <div className="conf-tags">
                    {c.specialties.map(s => <span key={s} className="tag tag-specialty">{s}</span>)}
                    <span className="tag tag-format">{c.format}</span>
                    {c.offers_cme && <span className="tag tag-role">CME</span>}
                    {c.claimed_by
                      ? <span className="tag tag-claimed">Verified organizer</span>
                      : c.source === 'aggregated' && <span className="tag tag-unclaimed">Unclaimed</span>}
                  </div>
                </div>
              </a>
            ))}
          </>
        )}
      </div>

      <footer className="footer">
        <a href="/" className="footer-logo">ConferenceCal</a>
        <nav className="footer-links">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="mailto:hello@conferencecal.org">Contact</a>
        </nav>
      </footer>
    </>
  )
}
