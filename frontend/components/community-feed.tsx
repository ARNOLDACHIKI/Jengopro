'use client'

import Link from 'next/link'
import { useId, useMemo, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, ChevronRight, Compass, Hammer, Menu, MessageCircle, Plus, Search, Share2, Users, X } from 'lucide-react'
import { questions } from '@/lib/community-data'
import { SiteNavigation } from '@/components/site-navigation'
import { IcdboMark } from '@/components/icdbo-mark'

type Question = (typeof questions)[number]
const feedQuestions = [questions[0], questions[3], questions[1], questions[2]]
const topics = [
  { label: 'All topics', tag: 'All topics' },
  { label: 'Structural & design', tag: 'STRUCTURAL' },
  { label: 'Costs & budgets', tag: 'COSTS & BUDGETS' },
  { label: 'Materials', tag: 'MATERIALS' },
  { label: 'Project journals', tag: 'PROJECT JOURNAL' },
]

function FeedPost({ post }: { post: Question }) {
  const replyId = useId()
  const [vote, setVote] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [reply, setReply] = useState('')
  const [replies, setReplies] = useState<string[]>([])
  const [shared, setShared] = useState(false)
  function addReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!reply.trim()) return
    setReplies((current) => [...current, reply.trim()])
    setReply('')
  }
  async function sharePost() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/community`)
      setShared(true)
    } catch {
      setShared(false)
    }
  }
  return <article className="feed-post">
    <div className="post-meta"><span className="post-avatar">{post.avatar}</span><div><strong>j/{post.tag.toLowerCase().replaceAll(' & ', '-').replaceAll(' ', '-')}</strong><span> · {post.time}</span><small>Posted by {post.author}</small></div><Link href="/login?next=%2F%3Fcreate%3D1" className="post-join">Ask a question</Link></div>
    <h2>{post.title}</h2>
    <p className="post-body">{post.body}</p>
    {post.tag === 'PROJECT JOURNAL' && <div className="post-image"><img src="/community-construction-hero.png" alt="An illustrative construction site at sunset"/><span>PROJECT JOURNALS <ArrowRight aria-hidden="true"/></span></div>}
    <div className="post-actions">
      <div className="vote-control"><button aria-label={`Upvote ${post.title}`} aria-pressed={vote === 1} onClick={() => setVote(vote === 1 ? 0 : 1)}><ArrowUp/></button><span>{vote === 0 ? 'Vote' : vote > 0 ? '+1' : '−1'}</span><button aria-label={`Downvote ${post.title}`} aria-pressed={vote === -1} onClick={() => setVote(vote === -1 ? 0 : -1)}><ArrowDown/></button></div>
      <button className="post-action" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}><MessageCircle/> {post.replies + replies.length} replies</button>
      <button className="post-action" onClick={sharePost}><Share2/> {shared ? 'Community link copied' : 'Share community'}</button>
    </div>
    {expanded && <div className="post-replies"><p>Community replies are part of this preview. Your reply is visible only during this visit.</p>{replies.map((item, index) => <div className="preview-reply" key={`${item}-${index}`}><strong>You</strong><span>{item}</span></div>)}<form onSubmit={addReply}><label className="sr-only" htmlFor={replyId}>Write a reply to {post.title}</label><input id={replyId} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Add to the conversation" required/><button type="submit">Reply</button></form></div>}
  </article>
}

export function CommunityFeed({ initialQuery = '', explore = false }: { initialQuery?: string; explore?: boolean }) {
  const [query, setQuery] = useState(initialQuery)
  const [topic, setTopic] = useState('All topics')
  const [menuOpen, setMenuOpen] = useState(false)
  const visible = useMemo(() => feedQuestions.filter((post) => (topic === 'All topics' || post.tag === topic) && `${post.title} ${post.body} ${post.tag} ${post.author}`.toLowerCase().includes(query.toLowerCase())), [query, topic])
  const chooseTopic = (tag: string) => { setTopic(tag); setMenuOpen(false) }
  return <main className="community-app font-sans">
    <header className="feed-header"><button className="feed-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button><Link className="feed-brand" href="/" aria-label="Jengopro home"><span className="feed-brand-icon"><Hammer/></span><IcdboMark/><span>jengo<span>pro</span></span></Link><label className="feed-search"><Search/><span className="sr-only">Search community discussions</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Jengopro"/></label><div className="feed-header-actions"><Link className="feed-login" href="/login">Log in</Link><Link className="feed-signup" href="/login">Get started</Link></div></header>
    <div className="feed-layout">
      <SiteNavigation open={menuOpen}/>
      <section className="feed-main" aria-label={explore ? 'Explore discussions' : 'Home feed'}><div className="feed-intro"><div><span className="feed-kicker">{explore ? 'EXPLORE JENGOPRO' : 'HOME'}</span><h1>{explore ? 'Explore discussions.' : 'Good builds start here.'}</h1><p>Ask questions, share your journey, and learn from the people building with you.</p></div><Link className="feed-create" href="/login?next=%2F%3Fcreate%3D1"><Plus/> <span>Create post</span></Link></div>
        <div className="feed-tabs"><button className={topic === 'All topics' ? 'current' : ''} onClick={() => chooseTopic('All topics')}>For you</button><button className={topic === 'PROJECT JOURNAL' ? 'current' : ''} onClick={() => chooseTopic('PROJECT JOURNAL')}>Project journals</button><button className={topic === 'COSTS & BUDGETS' ? 'current' : ''} onClick={() => chooseTopic('COSTS & BUDGETS')}>Costs & budgets</button><span>{explore ? 'EXPLORE FEED' : 'HOME FEED'}</span></div>
        <div className="feed-context"><span>{topic === 'All topics' ? 'Latest discussions' : topics.find((item) => item.tag === topic)?.label}</span><span>Preview · interactions not saved</span></div>
        <div aria-live="polite">{visible.length ? visible.map((post) => <FeedPost key={`${post.author}-${post.title}`} post={post}/>) : <div className="feed-empty"><Search/><h2>No discussions found</h2><p>Try another search or explore all topics.</p><button onClick={() => { setTopic('All topics'); setQuery('') }}>Clear filters</button></div>}</div>
      </section>
      <aside className="feed-right" aria-label="Community information"><div className="join-card"><div className="join-icon"><Users/></div><span className="side-label">WELCOME TO JENGOPRO</span><h2>A better way to build, together.</h2><p>From first questions to final finishes, there is a place for you here.</p><Link href="/login">Join the community <ArrowRight/></Link><small>Already part of Jengopro? <Link href="/login">Log in</Link></small></div><div className="popular-card"><div className="right-heading"><span>POPULAR TOPICS</span><Compass/></div>{topics.slice(1).map((item, index) => <button key={item.tag} onClick={() => chooseTopic(item.tag)}><span className="popular-number">0{index + 1}</span><span className="topic-icon">{item.label.charAt(0)}</span><span><strong>{item.label}</strong><small>Explore discussions</small></span><ChevronRight/></button>)}<button className="see-all" onClick={() => chooseTopic('All topics')}>See all topics <ArrowRight/></button></div><div className="right-footer"><Link href="/explore">Explore</Link><Link href="/resources">Resources</Link><Link href="/events">Events</Link><Link href="/pricing">Pricing</Link><span>Jengopro · Built for better builds.</span></div></aside>
    </div>
  </main>
}
