'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/Navbar'

interface PendingConference {
  id: string
  title: string
  start_date: string
  location_city: string | null
  location_country: string | null
  website_url: string | null
  description: string | null
  submitted_by: string | null
}

interface PendingClaim {
  id: string
  conference_id: string
  organization_name: string
  proof_url: string | null
  message: string | null
  created_at: string
  conferences?: { title: string } | null
}

export default function AdminPage() {
  const supabase = createClient()
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [conferences, setConferences] = useState<PendingConference[]>([])
  const [claims, setClaims] = useState<PendingClaim[]>([])
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setIsAdmin(false); return }

    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single()

    if (!profile?.is_admin) { setIsAdmin(false); return }
    setIsAdmin(true)

    const [{ data: confs }, { data: claimRows }] = await Promise.all([
      supabase
        .from('conferences')
        .select('id, title, start_date, location_city, location_country, website_url, description, submitted_by')
        .eq('status', 'pending')
        .order('created_at', { ascending: true }),
      supabase
        .from('claim_requests')
        .select('id, conference_id, organization_name, proof_url, message, created_at, conferences(title)')
        .eq('status', 'pending')
        .order('created_at', { ascending: true }),
    ])

    setConferences(confs ?? [])
    setClaims((claimRows as unknown as PendingClaim[]) ?? [])
  }, [])

  useEffect(() => { load() }, [load])

  async function moderateConference(id: string, action: 'approved' | 'rejected') {
    setBusy(id)
    const { data: { user } } = await supabase.auth.getUser()

    await supabase
      .from('conferences')
      .update({ status: action === 'approved' ? 'live' : 'rejected' })
      .eq('id', id)

    await supabase.from('moderation_log').insert({
      conference_id: id,
      admin_id: user?.id ?? null,
      action,
    })

    setConferences(prev => prev.filter(c => c.id !== id))
    setBusy(null)
  }

  async function moderateClaim(claim: PendingClaim, action: 'approved' | 'rejected') {
    setBusy(claim.id)
    const { data: { user } } = await supabase.auth.getUser()

    const { data: claimRow } = await supabase
      .from('claim_requests')
      .select('requested_by')
      .eq('id', claim.id)
      .single()

    await supabase
      .from('claim_requests')
      .update({ status: action, reviewed_by: user?.id ?? null, reviewed_at: new Date().toISOString() })
      .eq('id', claim.id)

    if (action === 'approved' && claimRow?.requested_by) {
      await supabase
        .from('conferences')
        .update({ claimed_by: claimRow.requested_by })
        .eq('id', claim.conference_id)

      await supabase.from('moderation_log').insert({
        conference_id: claim.conference_id,
        admin_id: user?.id ?? null,
        action: 'claimed',
        note: claim.organization_name,
      })
    }

    setClaims(prev => prev.filter(c => c.id !== claim.id))
    setBusy(null)
  }

  if (isAdmin === null) {
    return <><Navbar /><div className="container"><div className="empty-state"><p>Loading…</p></div></div></>
  }

  if (isAdmin === false) {
    return (
      <>
        <Navbar />
        <div className="container">
          <div className="empty-state">
            <h3>Admin access required</h3>
            <p>Your account does not have moderation permissions.</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>Moderation queue</h1>
          <p>{conferences.length} pending event{conferences.length !== 1 ? 's' : ''} · {claims.length} pending claim{claims.length !== 1 ? 's' : ''}</p>
        </div>

        <h2 style={{ fontSize: 16, fontWeight: 500, margin: '1rem 0 0.75rem' }}>Submitted events</h2>
        {conferences.length === 0 ? (
          <div className="empty-state"><p>Nothing waiting for review.</p></div>
        ) : conferences.map(c => (
          <div className="conf-card" key={c.id}>
            <div className="conf-body">
              <div className="conf-title">{c.title}</div>
              <div className="conf-meta">
                {c.start_date}
                {c.location_city ? ` · ${c.location_city}${c.location_country ? `, ${c.location_country}` : ''}` : ''}
              </div>
              {c.description && <p style={{ fontSize: 13, color: 'var(--ink-2)' }}>{c.description}</p>}
              {c.website_url && (
                <a href={c.website_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>
                  {c.website_url}
                </a>
              )}
            </div>
            <div className="conf-actions">
              <button className="btn btn-primary btn-sm" disabled={busy === c.id} onClick={() => moderateConference(c.id, 'approved')}>
                Approve
              </button>
              <button className="btn btn-ghost btn-sm" disabled={busy === c.id} onClick={() => moderateConference(c.id, 'rejected')}>
                Reject
              </button>
            </div>
          </div>
        ))}

        <h2 style={{ fontSize: 16, fontWeight: 500, margin: '2rem 0 0.75rem' }}>Claim requests</h2>
        {claims.length === 0 ? (
          <div className="empty-state"><p>No claims waiting for review.</p></div>
        ) : claims.map(cl => (
          <div className="conf-card" key={cl.id}>
            <div className="conf-body">
              <div className="conf-title">{cl.conferences?.title ?? 'Event'}</div>
              <div className="conf-meta">Claimed by {cl.organization_name}</div>
              {cl.message && <p style={{ fontSize: 13, color: 'var(--ink-2)' }}>{cl.message}</p>}
              {cl.proof_url && (
                <a href={cl.proof_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>
                  {cl.proof_url}
                </a>
              )}
            </div>
            <div className="conf-actions">
              <button className="btn btn-primary btn-sm" disabled={busy === cl.id} onClick={() => moderateClaim(cl, 'approved')}>
                Approve
              </button>
              <button className="btn btn-ghost btn-sm" disabled={busy === cl.id} onClick={() => moderateClaim(cl, 'rejected')}>
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
