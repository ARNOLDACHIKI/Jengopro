import type { Metadata } from 'next'
import { EventsPage } from '@/components/events-page'

export const metadata: Metadata = { title: 'Construction Events | Jengopro', description: 'Discover construction workshops, meetups and industry events around Kenya.' }

export default function Page() {
  return <EventsPage />
}
