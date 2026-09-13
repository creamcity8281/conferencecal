'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/Navbar'
import { locationLabel, type Conference } from '@/lib/types'
import type { User } from '@supabase/supabase-js'

function fmt(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export default function ConferenceDetailPage() {
  const { id } = useParams() as { id: string }
  const supabase = createClient()

  const [conf, setConf] = useState<Conference | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const [showClaim, setShowClaim] = useState(false)
  const [org, setOrg] = useState('')
  const [proof, setProof] = useState('')
  const [note, setNote] = useState('')
  const [claiming, setClaiming] = useState(false)
  const [claimResult, setClaimResult] = useState<{ ok?: boolean; error?: string } | null>(null)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      const { data } = await supabase.from('conferences').select('*').eq('id', id).single()
      setConf((data as Conference) ?? null)
      setLoading(false)
    }
    load()
  }, [id])

  async function submitClaim(e: React.FormEvent) {
    e.preventDefault()
    setClaiming(true)
    setClaimResult(null)

    const res = await fetch('/api/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conference_id: id, organization_name: org, proof_url: proof || undefined, message: note || undefined }),
    })
    const data = await res.json()
    setClaiming(false)

    if (data.success) { setClaimResult({ ok: true }); setShowClaim(false) }
    else setClaimResult({ error: data.error })
  }

  if (loading) return <><Navbar /><div className="container"><div className="empty-state"><p>Loading…</p></div></div></>
  if (!conf) return <><Navbar /><div className="container"><div className="empty-state"><h3>Conference not found</h3><p>This event may have been removed or is pending review.</p></div></div></>

  const unclaimed = !conf.claimed_by && conf.source === 'aggregated'

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="detail-header">
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            {conf.specialties.map(s => <span key={s} className="tag tag-specialty">{s}</span>)}
            <span className="tag tag-format">{conf.format}</span>
            {conf.claimed_by && <span className="tag tag-claimed">Verified organizer</span>}
            {unclaimed && <span className="tag tag-unclaimed">Unclaimed event</span>}
          </div>

          <h1 className="detail-title">{conf.title}</h1>

          <div className="detail-meta">
            <span className="detail-meta-item">{locationLabel(conf)}</span>
            <span className="detail-meta-item">
              {fmt(conf.start_date)}{conf.end_date && conf.end_date !== conf.start_date ? ` – ${fmt(conf.end_date)}` : ''}
            </span>
            {conf.venue && <span className="detail-meta-item">{conf.venue}</span>}
          </div>

          {conf.website_url && (
            <a href={conf.website_url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Visit conference website
            </a>
          )}
        </div>

        <div className="detail-body">
          <div className="detail-main">
            {conf.description && (<><h2>About this conference</h2><p>{conf.description}</p></>)}

            <h2>Target audience</h2>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {conf.roles.map(r => <span key={r} className="tag tag-role">{r}</span>)}
            </div>

            {conf.abstract_deadline && (
              <><h2>Important dates</h2><p>Abstract submission deadline: {fmt(conf.abstract_deadline)}</p></>
            )}
          </div>

          <div className="detail-sidebar">
            <div className="sidebar-card">
              <h3>Event details</h3>
              <div className="sidebar-row"><span className="sidebar-label">Format</span><span className="sidebar-value">{conf.format}</span></div>
              {conf.fee_type && <div className="sidebar-row"><span className="sidebar-label">Registration</span><span className="sidebar-value">{conf.fee_type}</span></div>}
              <div className="sidebar-row">
                <span className="sidebar-label">CME credits</span>
                <span className="sidebar-value">{conf.offers_cme ? (conf.cme_credits_type || 'Yes') : 'No'}</span>
              </div>
              {conf.expected_attendance && <div className="sidebar-row"><span className="sidebar-label">Attendance</span><span className="sidebar-value">{conf.expected_attendance}</span></div>}
            </div>

            {conf.claimed_by ? (
              <div className="claim-card claimed">
                <h3>Verified organizer</h3>
                <p>This listing is managed by the conference organizer.</p>
              </div>
            ) : unclaimed && (
              <div className="claim-card">
                <h3>Are you the organizer?</h3>
                <p>This event was added from public sources. Claim it to get a verified badge and manage the listing.</p>

                {claimResult?.ok && <div className="alert alert-success">Claim submitted — we&apos;ll review it within 48 hours.</div>}
                {claimResult?.error && <div className="alert alert-error">{claimResult.error}</div>}

                {!claimResult?.ok && !showClaim && (
                  <button className="btn btn-outline btn-sm" onClick={() => {
                    if (!user) { window.location.href = `/login?redirect=/conference/${id}`; return }
                    setShowClaim(true)
                  }}>Claim this event</button>
                )}

                {showClaim && (
                  <form onSubmit={submitClaim} style={{ marginTop: 12 }}>
                    <div className="form-group">
                      <label>Your organization <span className="label-req">*</span></label>
                      <input type="text" value={org} onChange={e => setOrg(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>Proof link</label>
                      <input type="url" value={proof} onChange={e => setProof(e.target.value)} placeholder="https://" />
                      <div className="form-hint">A page showing your role with the organizer</div>
                    </div>
                    <div className="form-group">
                      <label>Additional info</label>
                      <textarea value={note} onChange={e => setNote(e.target.value)} rows={3} />
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowClaim(false)}>Cancel</button>
                      <button type="submit" className="btn btn-primary btn-sm" disabled={claiming}>
                        {claiming ? 'Submitting…' : 'Submit claim'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
