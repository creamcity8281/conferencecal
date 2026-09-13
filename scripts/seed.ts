import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local')
  process.exit(1)
}

const supabase = createClient(url, key)

const conferences = [
  { title: 'AACR Annual Meeting 2026', description: 'The largest cancer research conference in the world, featuring late-breaking research across all areas of cancer science.', website_url: 'https://www.aacr.org/meeting/aacr-annual-meeting/', start_date: '2026-04-04', end_date: '2026-04-09', city: 'Chicago', country: 'USA', venue: 'McCormick Place', format: 'in-person', offers_cme: true, cme_credits_type: 'AMA PRA Category 1', fee_type: 'paid', expected_attendance: '10,000+', specialties: ['Oncology'], roles: ['Physician', 'Researcher'] },
  { title: 'European Congress of Immunology 2026', description: 'Premier immunology event in Europe bringing together researchers and clinicians from around the world.', website_url: 'https://www.eci2026.org', start_date: '2026-04-18', end_date: '2026-04-21', city: 'Amsterdam', country: 'Netherlands', venue: null, format: 'hybrid', offers_cme: true, cme_credits_type: 'European CME credits', fee_type: 'paid', expected_attendance: '2,000–10,000', specialties: ['Immunotherapy'], roles: ['Researcher', 'Physician'] },
  { title: 'ACC.26 — American College of Cardiology', description: 'Innovations in cardiovascular medicine including the latest clinical trials and practice-changing science.', website_url: 'https://www.acc.org/education-and-meetings/meetings', start_date: '2026-03-29', end_date: '2026-03-31', city: 'Atlanta', country: 'USA', venue: null, format: 'in-person', offers_cme: true, cme_credits_type: 'AMA PRA Category 1', fee_type: 'paid', expected_attendance: '10,000+', specialties: ['Cardiology'], roles: ['Physician', 'Nurse'] },
  { title: 'AAN Annual Meeting 2026', description: 'American Academy of Neurology flagship event featuring cutting-edge neurology research and education.', website_url: 'https://www.aan.com/events/annual-meeting', start_date: '2026-04-25', end_date: '2026-04-29', city: 'Denver', country: 'USA', venue: null, format: 'hybrid', offers_cme: true, cme_credits_type: 'AMA PRA Category 1', fee_type: 'paid', expected_attendance: '10,000+', specialties: ['Neurology'], roles: ['Physician', 'Researcher'] },
  { title: 'ECCMID 2026', description: 'European Congress of Clinical Microbiology and Infectious Diseases.', website_url: 'https://www.eccmid.org', start_date: '2026-05-11', end_date: '2026-05-14', city: 'Vienna', country: 'Austria', venue: null, format: 'in-person', offers_cme: false, cme_credits_type: null, fee_type: 'paid', expected_attendance: '10,000+', specialties: ['Infectious Disease'], roles: ['Physician', 'Researcher', 'Pharmacist'] },
  { title: 'ASCO Annual Meeting 2026', description: 'American Society of Clinical Oncology — the most influential clinical oncology conference globally.', website_url: 'https://conferences.asco.org/am/attend', start_date: '2026-05-29', end_date: '2026-06-02', city: 'Chicago', country: 'USA', venue: 'McCormick Place', format: 'hybrid', offers_cme: true, cme_credits_type: 'AMA PRA Category 1', fee_type: 'paid', expected_attendance: '10,000+', specialties: ['Oncology', 'Hematology'], roles: ['Physician', 'Researcher', 'Nurse'] },
  { title: 'World Congress of Pediatrics 2026', description: 'International Pediatric Association congress bringing together pediatric specialists from around the globe.', website_url: null, start_date: '2026-06-16', end_date: '2026-06-20', city: 'Sydney', country: 'Australia', venue: null, format: 'hybrid', offers_cme: false, cme_credits_type: null, fee_type: 'paid', expected_attendance: '2,000–10,000', specialties: ['Pediatrics'], roles: ['Physician', 'Nurse', 'Medical Student'] },
  { title: 'ESC Congress 2026', description: 'European Society of Cardiology — the largest cardiovascular medicine event in Europe.', website_url: 'https://www.escardio.org/Congresses-Events/ESC-Congress', start_date: '2026-08-29', end_date: '2026-09-02', city: 'Barcelona', country: 'Spain', venue: null, format: 'hybrid', offers_cme: true, cme_credits_type: 'European CME credits', fee_type: 'paid', expected_attendance: '10,000+', specialties: ['Cardiology'], roles: ['Physician', 'Researcher'] },
  { title: 'SITC Annual Meeting 2026', description: 'Society for Immunotherapy of Cancer — advancing cancer immunotherapy through science and collaboration.', website_url: 'https://www.sitcancer.org/2026/home', start_date: '2026-11-04', end_date: '2026-11-08', city: 'Phoenix', country: 'USA', venue: null, format: 'in-person', offers_cme: true, cme_credits_type: 'AMA PRA Category 1', fee_type: 'paid', expected_attendance: '2,000–10,000', specialties: ['Immunotherapy', 'Oncology'], roles: ['Physician', 'Researcher'] },
  { title: 'RSNA 2026', description: 'Radiological Society of North America — the premier radiology conference featuring the latest imaging science.', website_url: 'https://www.rsna.org/annual-meeting', start_date: '2026-11-29', end_date: '2026-12-03', city: 'Chicago', country: 'USA', venue: 'McCormick Place', format: 'in-person', offers_cme: true, cme_credits_type: 'AMA PRA Category 1', fee_type: 'paid', expected_attendance: '10,000+', specialties: ['Radiology'], roles: ['Physician'] },
  { title: 'ASH Annual Meeting 2026', description: 'American Society of Hematology — the largest hematology conference in the world.', website_url: 'https://www.hematology.org/meetings/annual-meeting', start_date: '2026-12-05', end_date: '2026-12-08', city: 'San Diego', country: 'USA', venue: null, format: 'hybrid', offers_cme: true, cme_credits_type: 'AMA PRA Category 1', fee_type: 'paid', expected_attendance: '10,000+', specialties: ['Hematology', 'Oncology'], roles: ['Physician', 'Researcher'] },
  { title: 'ESMO Congress 2026', description: 'European Society for Medical Oncology — leading oncology conference in Europe.', website_url: 'https://www.esmo.org/meetings/esmo-congress', start_date: '2026-09-18', end_date: '2026-09-22', city: 'Madrid', country: 'Spain', venue: null, format: 'hybrid', offers_cme: true, cme_credits_type: 'European CME credits', fee_type: 'paid', expected_attendance: '10,000+', specialties: ['Oncology'], roles: ['Physician', 'Researcher', 'Pharmacist'] },
]

async function seed() {
  console.log(`Seeding ${conferences.length} conferences...\n`)
  let inserted = 0, skipped = 0, failed = 0

  for (const c of conferences) {
    const { data: existing } = await supabase
      .from('conferences')
      .select('id')
      .eq('title', c.title)
      .eq('start_date', c.start_date)
      .maybeSingle()

    if (existing) {
      console.log(`  skip  ${c.title}`)
      skipped++
      continue
    }

    const { error } = await supabase
      .from('conferences')
      .insert({ ...c, source: 'aggregated', status: 'live', submitted_by: null })

    if (error) {
      console.error(`  FAIL  ${c.title} — ${error.message}`)
      failed++
    } else {
      console.log(`  ok    ${c.title}`)
      inserted++
    }
  }

  console.log(`\n${inserted} inserted, ${skipped} skipped, ${failed} failed.`)
  if (failed > 0) process.exit(1)
}

seed().catch(err => { console.error(err); process.exit(1) })
