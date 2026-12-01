'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, Clock3, Search, UserRound } from 'lucide-react'
import { CommunityStoryFeed } from '@/components/community-story-feed'
import { SiteFooter, SiteHeader } from '@/components/platform-pages'

type BlogPost = { id: string; title: string; excerpt: string; content: string; author: string; category: string; date: string; minutes: number; thumbnail: string }
type PublishedPost = { id: string; title: string; summary: string; body: string; category: string; metadata: { author?: string }; updated_at: string }

const categoryThumbnails: Record<string, string> = {
  'Project planning': '/blog/site-planning.png',
  'Costs & budgets': '/blog/boq-guide.png',
  'Site practice': '/blog/site-safety.png',
  Materials: '/blog/site-planning.png',
}
const starterPosts: BlogPost[] = [
  { id: 'site-planning', title: 'A calmer start: what to settle before the first dig', excerpt: 'A practical pre-construction checklist for turning a good idea into a site that is actually ready to build.', content: 'A little preparation makes the first weeks of a build feel much more manageable. Confirm your drawings, approvals and site access before materials arrive.\n\nAgree on who is responsible for decisions, how changes will be recorded, and when you will review progress. Keep a simple record of quotes and receipts in one place.\n\nMost importantly, make time for a proper handover between the design team and the people doing the work. Clear expectations are among the best tools on any site.', author: 'Jengopro Editorial', category: 'Project planning', date: 'Nov 18, 2026', minutes: 4, thumbnail: '/blog/site-planning.png' },
  { id: 'reading-boq', title: 'How to read a BOQ without getting lost in the numbers', excerpt: 'A quantity surveyor explains the sections worth checking before you compare estimates.', content: 'A bill of quantities is a shared map of the work, not just a final figure. Start by checking that the scope matches the drawings and that each estimate uses the same assumptions.\n\nLook for provisional sums, exclusions and items that are described broadly. Ask for clarification on anything that could change the total later.\n\nComparing like for like helps you make a confident decision. When in doubt, ask a registered quantity surveyor to walk through the document with you.', author: 'David Mwangi', category: 'Costs & budgets', date: 'Nov 12, 2026', minutes: 5, thumbnail: '/blog/boq-guide.png' },
  { id: 'site-safety', title: 'Small site-safety habits that make a big difference', excerpt: 'Simple routines crews can build into the workday, from tidy walkways to clear briefings.', content: 'Good site safety is a daily practice. Keep walkways clear, store tools in a consistent place, and make sure everyone knows where first-aid supplies are kept.\n\nA short toolbox talk at the start of the day gives the crew a chance to flag changing conditions and coordinate work.\n\nIf something feels unsafe, pause and raise it. Building a culture where people can speak up protects the whole team.', author: 'Amina Kariuki', category: 'Site practice', date: 'Nov 4, 2026', minutes: 3, thumbnail: '/blog/site-safety.png' },
]
const categories = ['All stories', 'Project planning', 'Costs & budgets', 'Site practice', 'Materials']

export function BlogPage() {
  const [posts, setPosts] = useState(starterPosts)
  const [category, setCategory] = useState('All stories')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    async function loadPublishedPosts() {
      try {
        const response = await fetch('/api/content?type=blog', { cache: 'no-store' })
        const result = await response.json() as { items?: PublishedPost[]; error?: string }
        if (!response.ok) throw new Error(result.error || 'Could not load published articles.')
        if (active) setLoadError('')
        if (!active) return
        const published = (result.items ?? []).map((post): BlogPost => ({
          id: post.id,
          title: post.title,
          excerpt: post.summary,
          content: post.body,
          author: post.metadata.author || 'Jengopro Editorial',
          category: post.category || 'Project planning',
          date: new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(post.updated_at)),
          minutes: Math.max(1, Math.ceil(post.body.trim().split(/\s+/).length / 190)),
          thumbnail: categoryThumbnails[post.category] || '/blog/site-planning.png',
        }))
        setPosts((current) => [...published, ...current.filter((post) => !published.some((item) => item.id === post.id))])
      } catch (requestError) {
        if (active) setLoadError(requestError instanceof Error ? requestError.message : 'Could not load published articles.')
      }
    }
    void loadPublishedPosts()
    return () => { active = false }
  }, [])

  const visiblePosts = useMemo(() => posts.filter((post) => {
    const matchesCategory = category === 'All stories' || post.category === category
    const matchesQuery = `${post.title} ${post.excerpt} ${post.author} ${post.category}`.toLowerCase().includes(query.toLowerCase())
    return matchesCategory && matchesQuery
  }), [posts, category, query])

  return <main className="site-shell">
    <SiteHeader />
    <section className="feature-hero blog-hero"><div className="feature-hero-inner"><div className="eyebrow"><span className="eyebrow-line" /> IDEAS FROM THE PEOPLE WHO BUILD</div><h1>Stories that move<br />the industry <em>forward.</em></h1><p>Lessons from the site, practical guides and fresh perspectives from Kenya’s construction community.</p><div className="blog-hero-actions"><a className="button button-lime" href="#community-stories"><BookOpen size={16} /> Write a story</a><span><BookOpen size={15} /> Learn from builders across the community</span></div></div><div className="feature-hero-note"><span>JENGOPRO JOURNAL</span><strong>Knowledge is<br />built together.</strong></div></section>
    <section className="feature-content">
      <div className="feature-toolbar"><div><div className="eyebrow"><span className="eyebrow-line" /> COMMUNITY JOURNAL</div><h2>Field notes &amp; fresh thinking</h2></div><label className="feature-search"><Search aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search guides" aria-label="Search blog stories" /></label></div>
      <div className="feature-filter-row" role="group" aria-label="Filter stories by topic">{categories.map((item) => <button key={item} className={category === item ? 'feature-filter active' : 'feature-filter'} onClick={() => setCategory(item)}>{item}</button>)}</div>
      {loadError && <p className="story-feed-error" role="alert">{loadError} Showing saved reading guides while the article feed is unavailable.</p>}
      <div className="blog-grid">{visiblePosts.map((post, index) => <article className={`blog-card ${index === 0 ? 'blog-card-featured' : ''}`} key={post.id}><div className={`blog-card-art blog-art-${index % 3}`}><img src={post.thumbnail} alt="" loading="lazy"/><span>{post.category}</span><BookOpen aria-hidden="true" /></div><div className="blog-card-body"><div className="blog-meta"><span><CalendarDays size={13} /> {post.date}</span><span><Clock3 size={13} /> {post.minutes} min read</span></div><h3><button onClick={() => setSelectedId(selectedId === post.id ? null : post.id)} aria-expanded={selectedId === post.id}>{post.title}</button></h3><p>{post.excerpt}</p><div className="blog-card-footer"><span><UserRound size={14} /> {post.author}</span><button onClick={() => setSelectedId(selectedId === post.id ? null : post.id)}>{selectedId === post.id ? 'Close guide' : 'Read guide'} <ArrowRight size={14} /></button></div>{selectedId === post.id && <div className="blog-full-story">{post.content}</div>}</div></article>)}</div>
      {!visiblePosts.length && <div className="feature-empty"><BookOpen /><h3>No stories found</h3><p>Try a different search or choose another topic.</p></div>}
    </section>
    <section className="feature-content community-story-content"><CommunityStoryFeed/></section>
    <SiteFooter />
  </main>
}
