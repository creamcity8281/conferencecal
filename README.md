# ConferenceCal — Full Platform

The global calendar for medical conferences. Browse, search, submit, and claim events.

**Live at**: [conferencecal.org](https://conferencecal.org)

## Stack
- **Frontend**: Next.js 14 (App Router) + Plain CSS
- **Database**: Supabase (PostgreSQL + Row Level Security)
- **Auth**: Supabase Auth (email/password + Google OAuth)
- **Calendar**: FullCalendar.js
- **Hosting**: Vercel

## Setup Guide

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign up (free)
2. Click **New Project** → name it `conferencecal`
3. Choose a strong database password and save it
4. Select the region closest to your users
5. Wait for the project to finish provisioning (~2 minutes)

### 2. Run the database schema

1. In your Supabase dashboard, click **SQL Editor** (left sidebar)
2. Click **New query**
3. Copy the entire contents of `supabase/schema.sql` and paste it
4. Click **Run** — you should see "Success. No rows returned"

### 3. Get your API keys

1. Go to **Settings → API** in Supabase
2. Copy these values into a new file called `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 4. Enable Google OAuth (optional)

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create OAuth credentials (Web application)
3. Set redirect URI to: `https://YOUR_PROJECT_ID.supabase.co/auth/v1/callback`
4. In Supabase: **Authentication → Providers → Google** → paste Client ID and Secret

### 5. Install and run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Seed the database with conferences

```bash
npm run seed
```

This populates 12 real medical conferences as "aggregated" events. They appear immediately in the browse view and can be claimed by organizers.

### 7. Deploy to Vercel

1. Push to GitHub
2. Import in Vercel → Add environment variables (same as .env.local)
3. Deploy

### 8. Add environment variables in Vercel

Go to your Vercel project → Settings → Environment Variables and add:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## Features

### Browse (list + calendar)
- Toggle between list view and calendar view
- Filter by specialty, role, and format
- Search by keyword, location, or conference name
- Click any event to see full details

### Submit events
- Authenticated users can submit conferences
- Multi-select specialty and role tags
- Events go to "pending" status for admin review

### Claim this event
- Aggregated (auto-discovered) events show a "Claim this event" button
- Organizers submit proof of ownership
- Admin approves → event gets "Verified organizer" badge

### Auth
- Email/password signup and login
- Google OAuth (if configured)
- Auto-redirect to login for protected pages (/submit)

## Project Structure

```
app/
  page.tsx              — Browse page (list + calendar views)
  login/page.tsx        — Login/signup page
  submit/page.tsx       — Event submission form
  conference/[id]/      — Conference detail + claim
  auth/callback/        — OAuth callback handler
  api/claim/            — Claim request API
components/
  Navbar.tsx            — Navigation with auth state
  CalendarView.tsx      — FullCalendar wrapper
lib/
  supabase/client.ts    — Browser Supabase client
  supabase/server.ts    — Server Supabase client
  types.ts              — TypeScript types + constants
supabase/
  schema.sql            — Full database schema
scripts/
  seed.ts               — Database seeder
middleware.ts           — Auth session refresh + route protection
```

## Making yourself an admin

After creating your account, run this in Supabase SQL Editor:

```sql
UPDATE profiles SET is_admin = true WHERE email = 'your@email.com';
```
