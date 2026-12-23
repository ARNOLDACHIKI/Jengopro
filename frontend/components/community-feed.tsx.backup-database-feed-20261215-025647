'use client'

import Link from 'next/link'
import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, ChevronRight, Compass, Hammer, Menu, MessageCircle, Plus, Search, Share2, Users, X } from 'lucide-react'
import { questions } from '@/lib/community-data'
import { IcdboMark } from '@/components/icdbo-mark'
import { SiteNavigation } from '@/components/site-navigation'

type Question = {
  id: string
  tag: string
  title: string
  body: string
  author: string
  avatar: string
  createdAt: string
  replies: number
  views: string
  color: string
  accepted: boolean
}
type Vote = -1 | 0 | 1
type PostComment = { id: string; author: string; body: string; createdAt: string }

const postStorageKey = 'jengopro-community-posts-v1'
const interactionStorageKey = 'jengopro-community-interactions-v1'
const topics = [
  { label: 'All topics', tag: 'All topics' },
  { label: 'Structural & design', tag: 'STRUCTURAL' },
  { label: 'Costs & budgets', tag: 'COSTS & BUDGETS' },
  { label: 'Materials', tag: 'MATERIALS' },
  { label: 'Project journals', tag: 'PROJECT JOURNAL' },
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isQuestion(value: unknown): value is Question {
  if (!isRecord(value)) return false
  return typeof value.id === 'string'
    && typeof value.tag === 'string'
    && typeof value.title === 'string'
    && typeof value.body === 'string'
    && typeof value.author === 'string'
    && typeof value.avatar === 'string'
    && typeof value.createdAt === 'string'
    && Number.isFinite(Date.parse(value.createdAt))
    && typeof value.replies === 'number'
    && typeof value.views === 'string'
    && typeof value.color === 'string'
    && typeof value.accepted === 'boolean'
}

function isPostComment(value: unknown): value is PostComment {
  if (!isRecord(value)) return false
  return typeof value.id === 'string'
    && typeof value.author === 'string'
    && typeof value.body === 'string'
    && typeof value.createdAt === 'string'
    && Number.isFinite(Date.parse(value.createdAt))
}

function relativeTime(timestamp: string, now: number) {
  const date = Date.parse(timestamp)
  if (!Number.isFinite(date)) return 'Time unavailable'
  const elapsedSeconds = Math.max(0, Math.floor((now - date) / 1000))
  if (elapsedSeconds < 45) return 'just now'
  if (elapsedSeconds < 3600) return `${Math.floor(elapsedSeconds / 60)} min ago`
  if (elapsedSeconds < 86_400) return `${Math.floor(elapsedSeconds / 3600)} hr ago`
  if (elapsedSeconds < 604_800) return `${Math.floor(elapsedSeconds / 86_400)} days ago`
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

function RelativeTime({ timestamp }: { timestamp: string }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  return <time dateTime={timestamp} title={timestamp}>{relativeTime(timestamp, now)}</time>
}

function FeedPost({ post, focusPost }: { post: Question; focusPost: boolean }) {
  const replyId = useId()
  const [vote, setVote] = useState<Vote>(0)
  const [comments, setComments] = useState<PostComment[]>([])
  const [expanded, setExpanded] = useState(focusPost)
  const [reply, setReply] = useState('')
  const [replyError, setReplyError] = useState('')
  const [shareFeedback, setShareFeedback] = useState('')
  const [storageFeedback, setStorageFeedback] = useState('')
  const [storageReady, setStorageReady] = useState(false)

  useEffect(() => {
    setExpanded(focusPost)
  }, [focusPost])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(interactionStorageKey)
      if (raw) {
        const saved = JSON.parse(raw) as unknown
        if (!isRecord(saved)) throw new Error('Saved interactions are not in the expected format.')
        const entry = saved[post.id]
        if (isRecord(entry)) {
          if (entry.vote === -1 || entry.vote === 0 || entry.vote === 1) setVote(entry.vote)
          if (Array.isArray(entry.comments)) setComments(entry.comments.filter(isPostComment))
        }
      }
    } catch {
      setStorageFeedback('Saved interactions could not be loaded from this browser.')
    } finally {
      setStorageReady(true)
    }
  }, [post.id])

  useEffect(() => {
    if (!storageReady) return
    try {
      const raw = window.localStorage.getItem(interactionStorageKey)
      const saved = raw ? JSON.parse(raw) as unknown : {}
      if (!isRecord(saved)) throw new Error('Saved interactions are not in the expected format.')
      saved[post.id] = { vote, comments }
      window.localStorage.setItem(interactionStorageKey, JSON.stringify(saved))
    } catch {
      setStorageFeedback('Your interaction works this visit, but could not be saved in this browser.')
    }
  }, [comments, post.id, storageReady, vote])

  function addReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = reply.trim()
    if (!body) {
      setReplyError('Write a comment before posting.')
      return
    }
    setComments((current) => [...current, {
      id: crypto.randomUUID(),
      author: 'You',
      body,
      createdAt: new Date().toISOString(),
    }])
    setReply('')
    setReplyError('')
  }

  async function sharePost() {
    const url = new URL(window.location.href)
    url.searchParams.delete('q')
    url.searchParams.set('post', post.id)
    url.hash = `post-${post.id}`
    setShareFeedback('')

    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: post.title, text: post.body, url: url.toString() })
        setShareFeedback('Post shared.')
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.toString())
        setShareFeedback('Post link copied.')
      } else {
        throw new Error('Sharing is not available in this browser.')
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setShareFeedback(error instanceof Error ? error.message : 'Could not share this post.')
    }
  }

  const changeVote = (nextVote: Vote) => setVote((current) => current === nextVote ? 0 : nextVote)

  return <article className="feed-post" id={`post-${post.id}`}>
    <div className="post-meta"><span className="post-avatar">{post.avatar}</span><div><strong>j/{post.tag.toLowerCase().replaceAll(' & ', '-').replaceAll(' ', '-')}</strong><span> · <RelativeTime timestamp={post.createdAt}/></span><small>Posted by {post.author}</small></div><Link href="/login?next=%2F%3Fcreate%3D1" className="post-join">Ask a question</Link></div>
    <h2>{post.title}</h2>
    <p className="post-body">{post.body}</p>
    {post.tag === 'PROJECT JOURNAL' && <div className="post-image"><img src="/community-construction-hero.png" alt="An illustrative construction site at sunset"/><span>PROJECT JOURNALS <ArrowRight aria-hidden="true"/></span></div>}
    <div className="post-actions">
      <div className="vote-control"><button aria-label={`Upvote ${post.title}`} aria-pressed={vote === 1} onClick={() => changeVote(1)}><ArrowUp/></button><span>{vote === 0 ? 'Vote' : vote > 0 ? '+1' : '−1'}</span><button aria-label={`Downvote ${post.title}`} aria-pressed={vote === -1} onClick={() => changeVote(-1)}><ArrowDown/></button></div>
      <button className="post-action" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls={`comments-${post.id}`} aria-label={`${expanded ? 'Hide' : 'View'} comments for ${post.title}`}><MessageCircle/> {comments.length} {comments.length === 1 ? 'reply' : 'replies'}</button>
      <button className="post-action" onClick={sharePost}><Share2/> Share community</button>
    </div>
    {(shareFeedback || storageFeedback) && <p className="post-feedback" role="status">{shareFeedback || storageFeedback}</p>}
    {expanded && <section className="post-replies" id={`comments-${post.id}`} aria-label={`Comments on ${post.title}`}><h3>Comments ({comments.length})</h3>{comments.length ? comments.map((item) => <div className="preview-reply" key={item.id}><strong>{item.author} <time dateTime={item.createdAt}>{relativeTime(item.createdAt, Date.now())}</time></strong><span>{item.body}</span></div>) : <p className="post-comments-empty">No comments yet. Start the conversation.</p>}<form onSubmit={addReply}><label className="sr-only" htmlFor={replyId}>Write a comment on {post.title}</label><input id={replyId} value={reply} onChange={(event) => { setReply(event.target.value); setReplyError('') }} placeholder="Add a comment" maxLength={2000} required/><button type="submit">Reply</button></form>{replyError && <p className="post-feedback" role="alert">{replyError}</p>}</section>}
  </article>
}

export function CommunityFeed({ initialQuery = '', initialCreate = false, explore = false, seededAt = Date.now() }: { initialQuery?: string; initialCreate?: boolean; explore?: boolean; seededAt?: number }) {
  const [query, setQuery] = useState(initialQuery)
  const [topic, setTopic] = useState('All topics')
  const [menuOpen, setMenuOpen] = useState(false)
  const [userPosts, setUserPosts] = useState<Question[]>([])
  const [postsLoaded, setPostsLoaded] = useState(false)
  const [storageNotice, setStorageNotice] = useState('')
  const [composerOpen, setComposerOpen] = useState(initialCreate)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftBody, setDraftBody] = useState('')
  const [draftTopic, setDraftTopic] = useState('STRUCTURAL')
  const [composerError, setComposerError] = useState('')
  const [focusPost, setFocusPost] = useState('')

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(postStorageKey)
      if (raw) {
        const saved = JSON.parse(raw) as unknown
        if (!Array.isArray(saved)) throw new Error('Saved posts are not in the expected format.')
        const posts = saved.filter(isQuestion)
        if (posts.length !== saved.length) setStorageNotice('Some saved posts could not be loaded.')
        setUserPosts(posts)
      }
    } catch {
      setStorageNotice('Saved posts could not be loaded from this browser.')
    } finally {
      setPostsLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (!postsLoaded) return
    try {
      window.localStorage.setItem(postStorageKey, JSON.stringify(userPosts))
    } catch {
      setStorageNotice('Your post is visible this visit, but could not be saved in this browser.')
    }
  }, [postsLoaded, userPosts])

  useEffect(() => {
    const requestedPost = new URLSearchParams(window.location.search).get('post')
    if (requestedPost) setFocusPost(requestedPost)
  }, [])

  useEffect(() => {
    if (!focusPost) return
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(`post-${focusPost}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [focusPost, userPosts])

  const feedQuestions = useMemo(() => questions.map(({ ageMinutes, ...post }) => ({
    ...post,
    createdAt: new Date(seededAt - ageMinutes * 60_000).toISOString(),
  })), [seededAt])
  const allPosts = useMemo(() => [...userPosts, ...feedQuestions], [feedQuestions, userPosts])
  const visible = useMemo(() => allPosts
    .filter((post) => (topic === 'All topics' || post.tag === topic)
      && `${post.title} ${post.body} ${post.tag} ${post.author}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt)), [allPosts, query, topic])

  const chooseTopic = (tag: string) => { setTopic(tag); setMenuOpen(false) }

  function createPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = draftTitle.trim()
    const body = draftBody.trim()
    if (title.length < 8) {
      setComposerError('Use at least 8 characters for the title.')
      return
    }
    if (body.length < 10) {
      setComposerError('Add at least 10 characters of detail.')
      return
    }
    const post: Question = {
      id: crypto.randomUUID(),
      tag: draftTopic,
      title,
      body,
      author: 'You',
      avatar: 'YO',
      createdAt: new Date().toISOString(),
      replies: 0,
      views: '0',
      color: 'lime',
      accepted: false,
    }
    setUserPosts((current) => [post, ...current])
    setTopic('All topics')
    setQuery('')
    setFocusPost(post.id)
    setComposerOpen(false)
    setDraftTitle('')
    setDraftBody('')
    setComposerError('')
  }

  return <main className="community-app font-sans">
    <header className="feed-header"><button className="feed-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button><Link className="feed-brand" href="/" aria-label="Jengopro home"><span className="feed-brand-icon"><Hammer/></span><IcdboMark/><span>jengo<span>pro</span></span></Link><label className="feed-search"><Search/><span className="sr-only">Search community discussions</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Jengopro"/></label><div className="feed-header-actions"><Link className="feed-login" href="/login">Log in</Link><Link className="feed-signup" href="/login">Get started</Link></div></header>
    <div className="feed-layout">
      <SiteNavigation open={menuOpen}/>
      <section className="feed-main" aria-label={explore ? 'Explore discussions' : 'Home feed'}><div className="feed-intro"><div><span className="feed-kicker">{explore ? 'EXPLORE JENGOPRO' : 'HOME'}</span><h1>{explore ? 'Explore discussions.' : 'Good builds start here.'}</h1><p>Ask questions, share your journey, and learn from the people building with you.</p></div><button className="feed-create" type="button" onClick={() => setComposerOpen((open) => !open)} aria-expanded={composerOpen}><Plus/> <span>Create post</span></button></div>
        <div className="feed-tabs"><button className={topic === 'All topics' ? 'current' : ''} onClick={() => chooseTopic('All topics')}>For you</button><button className={topic === 'PROJECT JOURNAL' ? 'current' : ''} onClick={() => chooseTopic('PROJECT JOURNAL')}>Project journals</button><button className={topic === 'COSTS & BUDGETS' ? 'current' : ''} onClick={() => chooseTopic('COSTS & BUDGETS')}>Costs & budgets</button><span>{explore ? 'EXPLORE FEED' : 'HOME FEED'}</span></div>
        <div className="feed-context"><span>{topic === 'All topics' ? 'Latest discussions' : topics.find((item) => item.tag === topic)?.label}</span><span>Example feed · your activity is saved on this browser only</span></div>
        {storageNotice && <p className="feed-storage-notice" role="status">{storageNotice}</p>}
        {composerOpen && <form className="feed-composer" onSubmit={createPost}><div className="composer-heading"><strong>Start a discussion</strong><button type="button" onClick={() => setComposerOpen(false)} aria-label="Close post composer"><X/></button></div><div className="feed-composer-fields"><label>Title<input value={draftTitle} onChange={(event) => { setDraftTitle(event.target.value); setComposerError('') }} minLength={8} maxLength={140} placeholder="What would you like to discuss?" required/></label><label>Topic<select value={draftTopic} onChange={(event) => setDraftTopic(event.target.value)}>{topics.slice(1).map((item) => <option key={item.tag} value={item.tag}>{item.label}</option>)}</select></label></div><label>Details<textarea value={draftBody} onChange={(event) => { setDraftBody(event.target.value); setComposerError('') }} minLength={10} maxLength={2000} rows={4} placeholder="Add context so the community can help." required/></label>{composerError && <p className="post-feedback" role="alert">{composerError}</p>}<div className="composer-bottom"><small>Saved on this browser only.</small><button type="submit">Post discussion</button></div></form>}
        <div aria-live="polite">{visible.length ? visible.map((post) => <FeedPost key={post.id} post={post} focusPost={focusPost === post.id}/>) : <div className="feed-empty"><Search/><h2>No discussions found</h2><p>Try another search or explore all topics.</p><button onClick={() => { setTopic('All topics'); setQuery('') }}>Clear filters</button></div>}</div>
      </section>
      <aside className="feed-right" aria-label="Community information"><div className="join-card"><div className="join-icon"><Users/></div><span className="side-label">WELCOME TO JENGOPRO</span><h2>A better way to build, together.</h2><p>From first questions to final finishes, there is a place for you here.</p><Link href="/login">Join the community <ArrowRight/></Link><small>Already part of Jengopro? <Link href="/login">Log in</Link></small></div><div className="popular-card"><div className="right-heading"><span>POPULAR TOPICS</span><Compass/></div>{topics.slice(1).map((item, index) => <button key={item.tag} onClick={() => chooseTopic(item.tag)}><span className="popular-number">0{index + 1}</span><span className="topic-icon">{item.label.charAt(0)}</span><span><strong>{item.label}</strong><small>Explore discussions</small></span><ChevronRight/></button>)}<button className="see-all" onClick={() => chooseTopic('All topics')}>See all topics <ArrowRight/></button></div><div className="right-footer"><Link href="/explore">Explore</Link><Link href="/resources">Resources</Link><Link href="/events">Events</Link><Link href="/pricing">Pricing</Link><span>Jengopro · Built for better builds.</span></div></aside>
    </div>
  </main>
}
