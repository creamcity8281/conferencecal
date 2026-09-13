'use client'

import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import listPlugin from '@fullcalendar/list'
import type { Conference } from '@/lib/types'
import { useRouter } from 'next/navigation'

interface Props {
  conferences: Conference[]
}

function getColorClass(specialties: string[]): string {
  const s = (specialties[0] || '').toLowerCase()
  if (s.includes('oncology')) return 'fc-event-oncology'
  if (s.includes('immuno')) return 'fc-event-immunotherapy'
  if (s.includes('cardio')) return 'fc-event-cardiology'
  if (s.includes('neuro')) return 'fc-event-neurology'
  return 'fc-event-default'
}

export default function CalendarView({ conferences }: Props) {
  const router = useRouter()

  const events = conferences.map(c => ({
    id: c.id,
    title: c.title,
    start: c.start_date,
    end: c.end_date || c.start_date,
    classNames: [getColorClass(c.specialties)],
    extendedProps: { conference: c },
  }))

  return (
    <div className="calendar-wrap">
      <FullCalendar
        plugins={[dayGridPlugin, listPlugin]}
        initialView="dayGridMonth"
        events={events}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,listMonth',
        }}
        height="auto"
        eventClick={(info) => {
          info.jsEvent.preventDefault()
          router.push(`/conference/${info.event.id}`)
        }}
        eventDisplay="block"
      />
    </div>
  )
}
