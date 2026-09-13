'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/Navbar'
import { SPECIALTIES, ROLES } from '@/lib/types'

export default function SubmitPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('')
  const [venue, setVenue] = useState('')
  const [format, setFormat] = useState('in-person')
  const [feeType, setFeeType] = useState('paid')
  const [offersCme, setOffersCme] = useState(false)
  const [cmeType, setCmeType] = useState('')
  const [attendance, setAttendance] = useState('')
  const [abstractDeadline, setAbstractDeadline] = useState('')
  const [specialties, setSpecialties] = useState<string[]>([])
  const [roles, setRoles] = useState<string[]>([])

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter(x => x !== v) : [...list, v])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (title.trim().length < 3) return setError('Title must be at least 3 characters')
    if (specialties.length === 0) return setError('Select at least one specialty')
    if (roles.length === 0) return setError('Select at least one target role')
    if (endDate && endDate < startDate) return setError('End date cannot be before the start date')

    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError('You must be signed in'); setLoading(false); return }

    const { error } = await supabase.from('conferences').insert({
      title: title.trim(),
      description: description || null,
      website_url: websiteUrl || null,
      start_date: startDate,
      end_date: endDate || startDate,
      city: format === 'virtual' ? null : (city || null),
      country: format === 'virtual' ? null : (country || null),
      venue: format === 'virtual' ? null : (venue || null),
      specialties,
      roles,
      format,
      offers_cme: offersCme,
      cme_credits_type: offersCme ? (cmeType || null) : null,
      fee_type: feeType,
      expected_attendance: attendance || null,
      abstract_deadline: abstractDeadline || null,
      submitted_by: user.id,
      source: 'user',
      status: 'pending',
    })

    setLoading(false)
    if (error) { setError(error.message); return }
    router.push('/?submitted=1')
  }

  return (
    <>
      <Navbar />
      <div className="submit-page">
        <div className="page-header">
          <h1>Submit a conference</h1>
          <p>Free for all organizers — events are reviewed and published within 48 hours</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="submit-card">
            <h2>Basic information</h2>

            <div className="form-group">
              <label>Conference name <span className="label-req">*</span></label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} maxLength={200} required />
              <div className="form-hint">{title.length} / 200</div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} maxLength={2000} />
              <div className="form-hint">{description.length} / 2000</div>
            </div>

            <div className="form-group">
              <label>Conference website</label>
              <input type="url" value={websiteUrl} onChange={e => setWebsiteUrl(e.target.value)} placeholder="https://..." />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Start date <span className="label-req">*</span></label>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>End date</label>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} min={startDate} />
                <div className="form-hint">Leave blank for single-day events</div>
              </div>
            </div>

            <div className="form-group">
              <label>Format <span className="label-req">*</span></label>
              <div className="tag-picker">
                {['in-person', 'virtual', 'hybrid'].map(f => (
                  <button type="button" key={f} className={`pick-tag ${format === f ? 'selected-format' : ''}`} onClick={() => setFormat(f)}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {format !== 'virtual' && (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input type="text" value={city} onChange={e => setCity(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Country</label>
                    <input type="text" value={country} onChange={e => setCountry(e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Venue</label>
                  <input type="text" value={venue} onChange={e => setVenue(e.target.value)} />
                </div>
              </>
            )}
          </div>

          <div className="submit-card">
            <h2>Classification</h2>

            <div className="form-group">
              <label>Medical specialty <span className="label-req">*</span></label>
              <div className="tag-picker">
                {SPECIALTIES.map(s => (
                  <button type="button" key={s} className={`pick-tag ${specialties.includes(s) ? 'selected-specialty' : ''}`} onClick={() => toggle(specialties, setSpecialties, s)}>{s}</button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginTop: 20 }}>
              <label>Target professional role <span className="label-req">*</span></label>
              <div className="tag-picker">
                {ROLES.map(r => (
                  <button type="button" key={r} className={`pick-tag ${roles.includes(r) ? 'selected-role' : ''}`} onClick={() => toggle(roles, setRoles, r)}>{r}</button>
                ))}
              </div>
            </div>

            <div className="form-row" style={{ marginTop: 20 }}>
              <div className="form-group">
                <label>Registration fee</label>
                <select value={feeType} onChange={e => setFeeType(e.target.value)}>
                  <option value="free">Free</option>
                  <option value="paid">Paid</option>
                  <option value="varies">Varies</option>
                </select>
              </div>
              <div className="form-group">
                <label>Expected attendance</label>
                <select value={attendance} onChange={e => setAttendance(e.target.value)}>
                  <option value="">Select...</option>
                  <option>Under 100</option>
                  <option>100–500</option>
                  <option>500–2,000</option>
                  <option>2,000–10,000</option>
                  <option>10,000+</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>
                <input type="checkbox" checked={offersCme} onChange={e => setOffersCme(e.target.checked)} style={{ width: 'auto', marginRight: 8 }} />
                This conference offers CME / CPD credits
              </label>
            </div>

            {offersCme && (
              <div className="form-group">
                <label>Credit type</label>
                <select value={cmeType} onChange={e => setCmeType(e.target.value)}>
                  <option value="">Select...</option>
                  <option>AMA PRA Category 1</option>
                  <option>European CME credits</option>
                  <option>To be confirmed</option>
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Abstract submission deadline</label>
              <input type="date" value={abstractDeadline} onChange={e => setAbstractDeadline(e.target.value)} />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => router.push('/')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit for review'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
