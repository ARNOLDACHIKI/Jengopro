'use client'

import { useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, CalendarDays, Clock3, PenLine, Search, Send, UserRound } from 'lucide-react'
import { SiteFooter, SiteHeader } from '@/components/platform-pages'

type BlogPost = { id: string; title: string; excerpt: string; content: string; author: string; category: string; date: string; minutes: number; thumbnail: string }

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
  const [formOpen, setFormOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [author, setAuthor] = useState('')
  const [title, setTitle] = useState('')
  const [topic, setTopic] = useState('Project planning')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')

  const visiblePosts = useMemo(() => posts.filter((post) => {
    const matchesCategory = category === 'All stories' || post.category === category
    const matchesQuery = `${post.title} ${post.excerpt} ${post.author} ${post.category}`.toLowerCase().includes(query.toLowerCase())
    return matchesCategory && matchesQuery
  }), [posts, category, query])

  function publishPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const newPost: BlogPost = {
      id: `community-${Date.now()}`,
      title: title.trim(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      author: author.trim(),
      category: topic,
      date: new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date()),
      minutes: Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 190)),
      thumbnail: categoryThumbnails[topic],
    }
    setPosts((current) => [newPost, ...current])
    setCategory('All stories')
    setQuery('')
    setSelectedId(newPost.id)
    setTitle('')
    setExcerpt('')
    setContent('')
    setAuthor('')
    setFormOpen(false)
    setNotice('Your story is now in this preview feed. It will reset when you leave or refresh the page.')
  }

  return <main className="site-shell"><SiteHeader /><section className="feature-hero blog-hero"><div className="feature-hero-inner"><div className="eyebrow"><span className="eyebrow-line" /> IDEAS FROM THE PEOPLE WHO BUILD</div><h1>Stories that move<br />the industry <em>forward.</em></h1><p>Lessons from the site, practical guides and fresh perspectives from Kenya’s construction community.</p><div className="blog-hero-actions"><button className="button button-lime" onClick={() => setFormOpen((open) => !open)}><PenLine size={16} /> Write a story</button><span><BookOpen size={15} /> Learn from builders across the community</span></div></div><div className="feature-hero-note"><span>JENGOPRO JOURNAL</span><strong>Knowledge is<br />built together.</strong></div></section>
      <section className="feature-content"><div className="feature-toolbar"><div><div className="eyebrow"><span className="eyebrow-line" /> COMMUNITY JOURNAL</div><h2>Field notes &amp; fresh thinking</h2></div><label className="feature-search"><Search aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search stories" aria-label="Search blog stories" /></label></div>
        {formOpen && <form className="feature-form" onSubmit={publishPost}><div className="feature-form-heading"><div><span className="eyebrow">YOUR EXPERIENCE MATTERS</span><h3>Share a story with the community</h3></div><button type="button" className="feature-icon-button" onClick={() => setFormOpen(false)} aria-label="Close story form">×</button></div><div className="feature-form-grid"><label>Your name<input required minLength={2} maxLength={80} value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="How should we credit you?" /></label><label>Topic<select value={topic} onChange={(event) => setTopic(event.target.value)}>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label className="form-span">Story title<input required minLength={8} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give your story a clear title" /></label><label className="form-span">Short introduction<textarea required minLength={20} maxLength={280} rows={2} value={excerpt} onChange={(event) => setExcerpt(event.target.value)} placeholder="What will readers learn?" /></label><label className="form-span">Your story<textarea required minLength={80} maxLength={6000} rows={7} value={content} onChange={(event) => setContent(event.target.value)} placeholder="Share a lesson, a how-to, or a moment from the work..." /></label></div><div className="feature-form-bottom"><span>Use your own words. Keep it helpful and respectful.</span><button className="button button-dark" type="submit">Publish story <Send size={15} /></button></div></form>}
        <div className="feature-filter-row" role="group" aria-label="Filter stories by topic">{categories.map((item) => <button key={item} className={category === item ? 'feature-filter active' : 'feature-filter'} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <div className="blog-grid">{visiblePosts.map((post, index) => <article className={`blog-card ${index === 0 ? 'blog-card-featured' : ''}`} key={post.id}><div className={`blog-card-art blog-art-${index % 3}`}><img src={post.thumbnail} alt="" loading="lazy"/><span>{post.category}</span><BookOpen aria-hidden="true" /></div><div className="blog-card-body"><div className="blog-meta"><span><CalendarDays size={13} /> {post.date}</span><span><Clock3 size={13} /> {post.minutes} min read</span></div><h3><button onClick={() => setSelectedId(selectedId === post.id ? null : post.id)} aria-expanded={selectedId === post.id}>{post.title}</button></h3><p>{post.excerpt}</p><div className="blog-card-footer"><span><UserRound size={14} /> {post.author}</span><button onClick={() => setSelectedId(selectedId === post.id ? null : post.id)}>{selectedId === post.id ? 'Close story' : 'Read story'} <ArrowRight size={14} /></button></div>{selectedId === post.id && <div className="blog-full-story">{post.content}</div>}</div></article>)}</div>
        {!visiblePosts.length && <div className="feature-empty"><BookOpen /><h3>No stories found</h3><p>Try a different search or choose another topic.</p></div>}
        <aside className="feature-disclaimer"><strong>Preview journal</strong><span>Stories you add are held in temporary page state and are not saved to a permanent account.</span><Link href="/community">Visit the community <ArrowRight size={14} /></Link></aside>
      </section>{notice && <div className="feature-toast" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message">×</button></div>}<SiteFooter /></main>
}
