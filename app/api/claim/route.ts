import { createServerSupabaseClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const body = await request.json()
  const { conference_id, organization_name, proof_url, message } = body

  if (!conference_id || !organization_name) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Check if already claimed
  const { data: existing } = await supabase
    .from('conferences')
    .select('claimed_by')
    .eq('id', conference_id)
    .single()

  if (existing?.claimed_by) {
    return NextResponse.json({ error: 'This event has already been claimed' }, { status: 400 })
  }

  // Check for existing pending claim by this user
  const { data: existingClaim } = await supabase
    .from('claim_requests')
    .select('id')
    .eq('conference_id', conference_id)
    .eq('requested_by', user.id)
    .eq('status', 'pending')
    .single()

  if (existingClaim) {
    return NextResponse.json({ error: 'You already have a pending claim for this event' }, { status: 400 })
  }

  // Submit claim request
  const { data, error } = await supabase
    .from('claim_requests')
    .insert({
      conference_id,
      requested_by: user.id,
      organization_name,
      proof_url: proof_url || null,
      message: message || null,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true, claim: data })
}
