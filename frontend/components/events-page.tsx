'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, CalendarDays, Check, Clock3, MapPin, Search, Ticket, Users } from 'lucide-react'
import { SiteFooter, SiteHeader } from '@/components/platform-pages'

type EventItem = { id: string; title: string; type: string; day: string; date: string; time: string; location: string; county: string; host: string; description: string; price: string; tone: string }
type PublishedEvent = { id: string; title: string; summary: string; category: string; metadata: { date?: string; location?: string; host?: string; county?: string; time?: string; price?: string }; updated_at: string }

const sampleEvents: EventItem[] = [
  { id: 'site-safety', title: 'Safer Sites: Practical Toolbox Talk', type: 'Workshop', day: '12', date: 'Dec 2026', time: '9:00 AM – 1:00 PM', location: 'KICC, Nairobi', county: 'Nairobi', host: 'BuildSafe Kenya', description: 'A hands-on session for site supervisors and crews covering daily briefings, PPE checks and practical risk spotting.', price: 'Free entry', tone: 'event-sage' },
  { id: 'materials', title: 'East Africa Building Materials Forum', type: 'Trade forum', day: '17', date: 'Dec 2026', time: '10:00 AM – 4:30 PM', location: 'Sarit Expo Centre, Westlands', county: 'Nairobi', host: 'Built Environment Network', description: 'Meet suppliers and practitioners exploring lower-waste materials, sourcing and quality standards.', price: 'KSh 1,500', tone: 'event-clay' },
  { id: 'cost-clinic', title: 'BOQ & Cost Planning Clinic', type: 'Training', day: '09', date: 'Jan 2027', time: '8:30 AM – 12:30 PM', location: 'NCA Training Centre, Ngara', county: 'Nairobi', host: 'Quantity Surveyors Circle', description: 'Bring your questions for a practical introduction to reading estimates and planning a realistic build budget.', price: 'KSh 800', tone: 'event-blue' },
  { id: 'mombasa-build', title: 'Coastal Construction Connect', type: 'Networking', day: '23', date: 'Jan 2027', time: '2:00 PM – 6:00 PM', location: 'Nyali, Mombasa', county: 'Mombasa', host: 'Coast Built Community', description: 'An afternoon to share projects, meet local trades and discuss construction challenges unique to the coast.', price: 'Free entry', tone: 'event-gold' },
  { id: 'green-build', title: 'Green Building Open Studio', type: 'Site visit', day: '06', date: 'Feb 2027', time: '9:30 AM – 12:00 PM', location: 'Karen, Nairobi', county: 'Nairobi', host: 'Kenya Green Building Society', description: 'A guided look at passive design choices, water efficiency and lessons from a local project team.', price: 'KSh 500', tone: 'event-moss' },
  { id: 'nakuru-network', title: 'Rift Valley Builders Meetup', type: 'Networking', day: '20', date: 'Feb 2027', time: '3:00 PM – 6:00 PM', location: 'Milimani, Nakuru', county: 'Nakuru', host: 'Builders Connect Nakuru', description: 'Connect with contractors, designers and suppliers working across Nakuru and the wider Rift Valley.', price: 'Free entry', tone: 'event-sand' },
]

const eventTypes = ['All events', 'Workshop', 'Trade forum', 'Training', 'Networking', 'Site visit']

export function EventsPage() {
  const [events, setEvents] = useState(sampleEvents)
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All events')
  const [area, setArea] = useState('All areas')
  const [joined, setJoined] = useState<string[]>([])
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    let active = true
    async function loadPublishedEvents() {
      try {
        const response = await fetch('/api/content?type=event', { cache: 'no-store' })
        const result = await response.json() as { items?: PublishedEvent[]; error?: string }
        if (!response.ok) throw new Error(result.error || 'Could not load published events.')
        if (!active) return
        const published = (result.items ?? []).map((event): EventItem => {
          const date = event.metadata.date ? new Date(`${event.metadata.date}T12:00:00`) : new Date(event.updated_at)
          return {
            id: event.id,
            title: event.title,
            type: event.category || 'Event',
            day: new Intl.DateTimeFormat('en-KE', { day: '2-digit' }).format(date),
            date: new Intl.DateTimeFormat('en-KE', { month: 'short', year: 'numeric' }).format(date),
            time: event.metadata.time || 'Time to be announced',
            location: event.metadata.location || 'Location to be announced',
            county: event.metadata.county || event.metadata.location?.split(',').at(-1)?.trim() || 'Nairobi',
            host: event.metadata.host || 'Jengopro',
            description: event.summary,
            price: event.metadata.price || 'See event details',
            tone: 'event-sage',
          }
        })
        setEvents((current) => [...published, ...current.filter((item) => !published.some((event) => event.id === item.id))])
      } catch (requestError) {
        if (active) setLoadError(requestError instanceof Error ? requestError.message : 'Could not load published events.')
      }
    }
    void loadPublishedEvents()
    return () => { active = false }
  }, [])
  const visible = useMemo(() => events.filter((event) => {
    const matchesQuery = `${event.title} ${event.location} ${event.host} ${event.description}`.toLowerCase().includes(query.toLowerCase())
    return matchesQuery && (type === 'All events' || type === event.type) && (area === 'All areas' || event.county === area)
  }), [events, query, type, area])
  const toggleJoin = (id: string) => setJoined((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])

  return <main className="site-shell"><SiteHeader /><section className="feature-hero events-hero"><div className="feature-hero-inner"><div className="eyebrow"><span className="eyebrow-line" /> WHERE THE INDUSTRY MEETS</div><h1>Make room for<br />what&apos;s <em>next.</em></h1><p>Find workshops, meetups and industry gatherings for the people shaping Kenya&apos;s built environment.</p><div className="event-location-chip"><MapPin size={15} /> Browse events near you <span>·</span> Kenya</div></div><div className="feature-hero-note"><span>LEARN · CONNECT · BUILD</span><strong>Good work<br />starts together.</strong></div></section>
    <section className="feature-content"><div className="feature-toolbar"><div><div className="eyebrow"><span className="eyebrow-line" /> CONSTRUCTION EVENTS</div><h2>Find your next gathering</h2></div><label className="feature-search"><Search aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events or areas" aria-label="Search events or locations" /></label></div>
      <div className="event-selectors"><label>Area<select value={area} onChange={(event) => setArea(event.target.value)}><option>All areas</option><option>Nairobi</option><option>Mombasa</option><option>Nakuru</option></select></label><div className="event-count"><CalendarDays size={16} /> {visible.length} upcoming listings</div></div>
      {loadError && <p className="feature-disclaimer" role="status">{loadError}</p>}
      <div className="feature-filter-row" role="group" aria-label="Filter events by type">{eventTypes.map((item) => <button key={item} className={type === item ? 'feature-filter active' : 'feature-filter'} onClick={() => setType(item)}>{item}</button>)}</div>
      <div className="events-grid">{visible.map((event) => { const isJoined = joined.includes(event.id); return <article className="event-card" key={event.id}><div className={`event-date ${event.tone}`}><span>{event.date}</span><strong>{event.day}</strong><CalendarDays size={15} /></div><div className="event-card-copy"><div className="event-type">{event.type}</div><h3>{event.title}</h3><p>{event.description}</p><div className="event-facts"><span><Clock3 size={14} /> {event.time}</span><span><MapPin size={14} /> {event.location}</span></div><div className="event-card-bottom"><span><Users size={14} /> {event.host} <i>·</i> {event.price}</span><button className={isJoined ? 'event-rsvp joined' : 'event-rsvp'} onClick={() => toggleJoin(event.id)} aria-pressed={isJoined}>{isJoined ? <><Check size={14} /> Interested</> : <>I&apos;m interested <ArrowRight size={14} /></>}</button></div></div></article> })}</div>
      {!visible.length && <div className="feature-empty"><Ticket /><h3>No events match those filters</h3><p>Try another area or event type.</p></div>}
      <aside className="feature-disclaimer"><strong>Local event preview</strong><span>These example listings are for the prototype and are not live-verified. RSVP choices are temporary.</span><a href="/community">Connect with local builders <ArrowRight size={14} /></a></aside>
    </section><SiteFooter /></main>
}
