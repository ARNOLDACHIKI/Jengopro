'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, CalendarDays, ChevronDown, Compass, Home, Plus } from 'lucide-react'
import { resourceSections } from '@/lib/resources'

export function SiteNavigation({ open = false, platform = false, onCreatePost }: { open?: boolean; platform?: boolean; onCreatePost?: () => void }) {
  const pathname = usePathname()
  const resourcesActive = pathname.startsWith('/resources') || pathname === '/blog'
  return <aside className={`feed-sidebar ${platform ? 'platform-sidebar' : ''} ${open ? 'feed-sidebar-open' : ''}`} aria-label="Site navigation">
    <nav aria-label="Main navigation">
      <Link className={`side-link ${pathname === '/' || pathname === '/community' ? 'active' : ''}`} href="/"><Home aria-hidden="true"/> Home</Link>
      <Link className={`side-link ${pathname === '/explore' ? 'active' : ''}`} href="/explore"><Compass aria-hidden="true"/> Explore</Link>
      <Link className={`side-link ${pathname === '/events' ? 'active' : ''}`} href="/events"><CalendarDays aria-hidden="true"/> Events</Link>
      <Link className="side-link" href="/?create=1" onClick={onCreatePost ? (event) => { event.preventDefault(); onCreatePost() } : undefined}><Plus aria-hidden="true"/> Create a post</Link>
    </nav>
    <div className="side-divider"/>
    <div className="side-label">RESOURCES</div>
    <details className="resource-nav" open={resourcesActive ? true : undefined}>
      <summary className="side-link"><BookOpen aria-hidden="true"/> Browse resources <ChevronDown className="resource-chevron" aria-hidden="true"/></summary>
      <nav aria-label="Resource categories" className="resource-nav-links">
        <Link href="/resources" className={pathname === '/resources' ? 'selected' : ''}>All resources</Link>
        {resourceSections.map((resource) => <Link key={resource.slug} href={`/resources/${resource.slug}`} className={pathname === `/resources/${resource.slug}` ? 'selected' : ''}>{resource.title}</Link>)}
        <Link href="/blog" className={pathname === '/blog' ? 'selected' : ''}>Articles &amp; stories</Link>
      </nav>
    </details>
    <div className="side-divider"/>
    <div className="side-label">JENGOPRO</div>
    <nav aria-label="More from Jengopro"><Link className={`side-link ${pathname === '/jengoconnect' ? 'active' : ''}`} href="/jengoconnect">JengoConnect</Link><Link className="side-link" href="/pricing">Pricing</Link><Link className="side-link" href="/stories">Build stories</Link></nav>
    <p className="side-note">Built for the people who build.<br/>© 2026 Jengopro</p>
  </aside>
}
