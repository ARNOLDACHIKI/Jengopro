import Link from 'next/link'
import { ArrowRight, BookOpen } from 'lucide-react'
import { SiteFooter, SiteHeader } from '@/components/platform-pages'
import { resourceSections } from '@/lib/resources'

type Resource = (typeof resourceSections)[number]

export function ResourcePage({ resource }: { resource?: Resource }) {
  return <main className="site-shell"><SiteHeader/><section className="resource-page">
    <div className="resource-heading"><span className="side-label">JENGOPRO RESOURCES</span><h1>{resource?.title ?? 'Resources for a better build'}</h1><p>{resource?.description ?? 'Practical starting points for the questions and decisions that come with a construction project.'}</p></div>
    {resource ? <><Link className="resource-back" href="/resources">← All resources</Link><section className="resource-content"><h2>Things to consider</h2><p>Use these starting points to guide your next conversation with your project team.</p><ul>{resource.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul><Link href="/blog">Read articles and stories <ArrowRight aria-hidden="true"/></Link></section></> : <div className="resource-grid">{resourceSections.map((item) => <Link key={item.slug} href={`/resources/${item.slug}`} className="resource-card"><BookOpen aria-hidden="true"/><h2>{item.title}</h2><p>{item.description}</p><span>Explore resource <ArrowRight aria-hidden="true"/></span></Link>)}<Link href="/blog" className="resource-card"><BookOpen aria-hidden="true"/><h2>Articles &amp; stories</h2><p>Read practical guides and perspectives from the construction community.</p><span>Browse articles <ArrowRight aria-hidden="true"/></span></Link></div>}
  </section><SiteFooter/></main>
}
