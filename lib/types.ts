export interface Conference {
  id: string
  title: string
  description: string | null
  website_url: string | null
  start_date: string
  end_date: string | null
  city: string | null
  country: string | null
  venue: string | null
  specialties: string[]
  roles: string[]
  format: 'in-person' | 'virtual' | 'hybrid'
  offers_cme: boolean
  cme_credits_type: string | null
  fee_type: 'free' | 'paid' | 'varies' | null
  expected_attendance: string | null
  abstract_deadline: string | null
  submitted_by: string | null
  claimed_by: string | null
  source: 'user' | 'aggregated' | 'admin'
  status: 'draft' | 'pending' | 'live' | 'rejected'
  is_featured: boolean
  created_at: string
  updated_at: string
}

export interface ClaimRequest {
  id: string
  conference_id: string
  requested_by: string
  organization_name: string
  proof_url: string | null
  message: string | null
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export const SPECIALTIES = [
  'Oncology', 'Immunotherapy', 'Hematology', 'Cardiology', 'Neurology',
  'Infectious Disease', 'Radiology', 'Pediatrics', 'Surgery', 'Pharmacology',
  'Internal Medicine', 'Dermatology', 'Pulmonology', 'Endocrinology',
  'Gastroenterology', 'Rheumatology', 'Nephrology', 'Ophthalmology',
  'Psychiatry', 'Emergency Medicine',
] as const

export const ROLES = [
  'Physician', 'Researcher', 'Nurse', 'Pharmacist',
  'Medical Student', 'Allied Health',
] as const

export const FORMATS = ['in-person', 'virtual', 'hybrid'] as const

export function locationLabel(c: Conference): string {
  if (c.format === 'virtual') return 'Virtual'
  return [c.city, c.country].filter(Boolean).join(', ')
}
