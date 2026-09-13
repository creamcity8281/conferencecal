import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ConferenceCal — Every Medical Conference, In One Place',
  description: 'The global calendar for healthcare professionals. Search and filter thousands of medical conferences by specialty, role, location, and format.',
  openGraph: {
    title: 'ConferenceCal — Every Medical Conference, In One Place',
    description: 'The global calendar for healthcare professionals. Free to browse, free to list.',
    url: 'https://conferencecal.org',
    siteName: 'ConferenceCal',
    type: 'website',
  },
  metadataBase: new URL('https://conferencecal.org'),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}
