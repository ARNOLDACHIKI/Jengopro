'use client'

import Link from 'next/link'
import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, ChevronRight, Compass, Hammer, Heart, Menu, MessageCircle, Plus, Repeat2, Search, Share2, Users, X } from 'lucide-react'
import { IcdboMark } from '@/components/icdbo-mark'
import { SiteNavigation } from '@/components/site-navigation'
import { getCurrentUser } from '@/lib/auth'

type Question = {
  id: string
  tag: string
  title: string
  body: string
  author: string
  authorUsername?: string
  avatar: string
  createdAt: string
  replies: number
  views: string
  color: string
  accepted: boolean
  likes: number
  reposts: number
  liked: boolean
  reposted: boolean
}
type PostComment = { id: string; author: string; body: string; createdAt: string }

type ApiStory = {
  id: string
  title: string
  summary: string
  body: string
  category: string
  status: 'draft' | 'published'
  author?: string
  authorUsername?: string
  createdAt: string
  commentCount?: number
  viewCount?: number
  likeCount?: number
  repostCount?: number
  likedByMe?: boolean
  repostedByMe?: boolean
}

function mapApiStory(story: ApiStory): Question {
  const category = story.category.toLowerCase()
  let tag = 'MATERIALS'

  if (category.includes('structur')) tag = 'STRUCTURAL'
  else if (category.includes('cost') || category.includes('budget')) tag = 'COSTS & BUDGETS'
  else if (category.includes('project') || category.includes('journal')) tag = 'PROJECT JOURNAL'

  const author = story.author?.trim() || 'JengoPro member'
  const initials = author.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()

  return {
    id: story.id,
    tag,
    title: story.title,
    body: story.summary || story.body,
    author,
    authorUsername: /^[a-z0-9_]{3,24}$/.test(story.authorUsername || '')
      ? story.authorUsername
      : undefined,
    avatar: initials || 'JM',
    createdAt: story.createdAt,
    replies: Number(story.commentCount || 0),
    views: String(story.viewCount || 0),
    color: 'lime',
    accepted: false,
    likes: Number(story.likeCount || 0),
    reposts: Number(story.repostCount || 0),
    liked: Boolean(story.likedByMe),
    reposted: Boolean(story.repostedByMe),
  }
}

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

const commentCache = new Map<string, { comments: PostComment[]; savedAt: number }>()
const COMMENT_CACHE_TTL = 30_000

function FeedPost({ post, focusPost }: { post: Question; focusPost: boolean }) {
  const replyId = useId()
  const [comments, setComments] = useState<PostComment[]>([])
  const [commentCount, setCommentCount] = useState(post.replies)
  const [likes, setLikes] = useState(post.likes)
  const [reposts, setReposts] = useState(post.reposts)
  const [liked, setLiked] = useState(post.liked)
  const [reposted, setReposted] = useState(post.reposted)
  const [expanded, setExpanded] = useState(focusPost)
  const [reply, setReply] = useState('')
  const [replyError, setReplyError] = useState('')
  const [shareFeedback, setShareFeedback] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [interactionLoading, setInteractionLoading] = useState<'like' | 'repost' | null>(null)
  const [loadedComments, setLoadedComments] = useState(false)
  const [commentsError, setCommentsError] = useState('')

  useEffect(() => {
    setExpanded(focusPost)
  }, [focusPost])

  async function readApiResponse(response: Response) {
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(
        typeof data.error === 'string'
          ? data.error
          : typeof data.message === 'string'
            ? data.message
            : `Request failed (${response.status}).`
      )
    }
    return data
  }

  async function requireLogin() {
    const user = await getCurrentUser()
    if (user) return true

    const next = `${window.location.pathname}${window.location.search}`
    window.location.assign(`/login?next=${encodeURIComponent(next)}`)
    return false
  }

  useEffect(() => {
    if (!expanded || loadedComments || commentsError) return

    const cached = commentCache.get(post.id)
    if (cached && Date.now() - cached.savedAt < COMMENT_CACHE_TTL) {
      setComments(cached.comments)
      setCommentCount(cached.comments.length)
      setLoadedComments(true)
      return
    }
    if (cached) commentCache.delete(post.id)

    let cancelled = false

    async function loadComments() {
      setLoadingComments(true)
      try {
        const response = await fetch(
          `/api/stories/${encodeURIComponent(post.id)}/comments`,
          { credentials: 'include' }
        )
        const data = await readApiResponse(response)
        if (cancelled) return

        const rows = Array.isArray(data.comments) ? data.comments : []
        const mapped = rows
          .filter((item: unknown) => {
            if (!item || typeof item !== 'object') return false
            const value = item as Record<string, unknown>
            return typeof value.id === 'string' &&
              typeof value.body === 'string' &&
              typeof value.createdAt === 'string'
          })
          .map((item: Record<string, unknown>) => ({
            id: String(item.id),
            body: String(item.body),
            createdAt: String(item.createdAt),
            author: typeof item.author === 'string'
              ? item.author
              : 'JengoPro member',
          }))

        commentCache.set(post.id, { comments: mapped, savedAt: Date.now() })
        setComments(mapped)
        setCommentCount(mapped.length)
        setLoadedComments(true)
        setCommentsError('')
      } catch (error) {
        if (!cancelled) {
          setCommentsError(error instanceof Error ? error.message : 'Could not load comments.')
        }
      } finally {
        if (!cancelled) setLoadingComments(false)
      }
    }

    void loadComments()
    return () => { cancelled = true }
  }, [expanded, loadedComments, commentsError, post.id])

  async function addReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = reply.trim()

    if (!body) {
      setReplyError('Write a comment before posting.')
      return
    }

    if (submitting) return
    setSubmitting(true)
    setReplyError('')

    try {
      if (!await requireLogin()) return

      const response = await fetch(
        `/api/stories/${encodeURIComponent(post.id)}/comments`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body }),
        }
      )
      const data = await readApiResponse(response)
      const item = data.comment

      if (!item || typeof item.id !== 'string' || typeof item.body !== 'string') {
        throw new Error('The server returned an unexpected comment response.')
      }

      const newComment: PostComment = {
        id: item.id,
        body: item.body,
        createdAt: item.createdAt || new Date().toISOString(),
        author: typeof item.author === 'string' ? item.author : 'You',
      }

      setComments(current => {
        const updated = [...current, newComment]
        commentCache.set(post.id, { comments: updated, savedAt: Date.now() })
        return updated
      })
      setCommentCount(current => current + 1)
      setReply('')
      setLoadedComments(true)
      setCommentsError('')
    } catch (error) {
      setReplyError(error instanceof Error ? error.message : 'Could not post your comment.')
    } finally {
      setSubmitting(false)
    }
  }

  async function toggleInteraction(kind: 'like' | 'repost') {
    if (interactionLoading) return
    setInteractionLoading(kind)

    try {
      if (!await requireLogin()) return

      const response = await fetch(
        `/api/stories/${encodeURIComponent(post.id)}/${kind}`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        }
      )
      const data = await readApiResponse(response)

      if (typeof data.active !== 'boolean') {
        throw new Error('The server returned an unexpected interaction response.')
      }

      if (kind === 'like') {
        setLiked(data.active)
        if (typeof data.likeCount === 'number') setLikes(data.likeCount)
      } else {
        setReposted(data.active)
        if (typeof data.repostCount === 'number') setReposts(data.repostCount)
      }
    } catch (error) {
      setReplyError(error instanceof Error ? error.message : `Could not update ${kind}.`)
    } finally {
      setInteractionLoading(null)
    }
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

  return <article className="feed-post" id={`post-${post.id}`}>
    <div className="post-meta"><span className="post-avatar">{post.avatar}</span><div><strong>j/{post.tag.toLowerCase().replaceAll(' & ', '-').replaceAll(' ', '-')}</strong><span> · <RelativeTime timestamp={post.createdAt}/></span><small>Posted by {post.authorUsername
          ? <Link href={`/u/${encodeURIComponent(post.authorUsername)}`} className="post-author-link">{post.author}</Link>
          : post.author}</small></div><Link href="/login?next=%2F%3Fcreate%3D1" className="post-join">Ask a question</Link></div>
    <h2>{post.title}</h2>
    <p className="post-body">{post.body}</p>
    {post.tag === 'PROJECT JOURNAL' && <div className="post-image"><img src="/community-construction-hero.png" alt="An illustrative construction site at sunset"/><span>PROJECT JOURNALS <ArrowRight aria-hidden="true"/></span></div>}
    <div className="post-actions">
      <button className="post-action" type="button" onClick={() => void toggleInteraction('like')} disabled={interactionLoading !== null} aria-pressed={liked} aria-label={`${liked ? 'Unlike' : 'Like'} ${post.title}`}><Heart fill={liked ? 'currentColor' : 'none'}/> {likes} {likes === 1 ? 'Like' : 'Likes'}</button>
      <button className="post-action" type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls={`comments-${post.id}`} aria-label={`${expanded ? 'Hide' : 'View'} comments for ${post.title}`}><MessageCircle/> {commentCount} {commentCount === 1 ? 'comment' : 'comments'}</button>
      <button className="post-action" type="button" onClick={() => void toggleInteraction('repost')} disabled={interactionLoading !== null} aria-pressed={reposted}><Repeat2/> {reposts} {reposts === 1 ? 'Repost' : 'Reposts'}</button>
      <button className="post-action" type="button" onClick={sharePost}><Share2/> Share</button>
    </div>
    {shareFeedback && <p className="post-feedback" role="status">{shareFeedback}</p>}
    {expanded && <section className="post-replies" id={`comments-${post.id}`} aria-label={`Comments on ${post.title}`}>
      <h3>Comments ({commentCount})</h3>
      {loadingComments && <p className="post-comments-empty">Loading comments…</p>}
      {commentsError && !loadingComments && <div className="post-comments-empty" role="alert">
        <p>{commentsError}</p>
        <button type="button" onClick={() => setCommentsError('')}>Retry loading comments</button>
      </div>}
      {!loadingComments && !commentsError && loadedComments && comments.length === 0 && <p className="post-comments-empty">No comments yet. Start the conversation.</p>}
      {comments.map(item => <div className="preview-reply" key={item.id}><strong>{item.author} <time dateTime={item.createdAt}>{relativeTime(item.createdAt, Date.now())}</time></strong><span>{item.body}</span></div>)}
      <form onSubmit={addReply}>
        <label className="sr-only" htmlFor={replyId}>Write a comment on {post.title}</label>
        <input id={replyId} value={reply} onChange={event => { setReply(event.target.value); setReplyError('') }} placeholder="Add a comment" maxLength={2000} required/>
        <button type="submit" disabled={submitting}>{submitting ? 'Posting…' : 'Reply'}</button>
      </form>
      {replyError && <p className="post-feedback" role="alert">{replyError}</p>}
    </section>}
  </article>
}

export function CommunityFeed({ initialQuery = '', initialCreate = false, explore = false, seededAt = Date.now() }: { initialQuery?: string; initialCreate?: boolean; explore?: boolean; seededAt?: number }) {
  const [query, setQuery] = useState(initialQuery)
  const [topic, setTopic] = useState('All topics')
  const [menuOpen, setMenuOpen] = useState(false)
  const [userPosts, setUserPosts] = useState<Question[]>([])
  const [postsLoaded, setPostsLoaded] = useState(false)
  const [storageNotice, setStorageNotice] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [composerOpen, setComposerOpen] = useState(initialCreate)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftBody, setDraftBody] = useState('')
  const [draftTopic, setDraftTopic] = useState('STRUCTURAL')
  const [composerError, setComposerError] = useState('')
  const [focusPost, setFocusPost] = useState('')

  useEffect(() => {
    let active = true

    async function loadFeed() {
      try {
        const [response, user] = await Promise.all([
          fetch('/api/stories', {
            credentials: 'same-origin',
            cache: 'no-store',
          }),
          getCurrentUser(),
        ])

        if (!response.ok) {
          const data = await response.json().catch(() => ({}))
          throw new Error(data.error || 'The community feed could not be loaded.')
        }

        const data = await response.json()
        if (!active) return

        setUserPosts(Array.isArray(data.stories) ? data.stories.map(mapApiStory) : [])
        setAuthenticated(Boolean(user))
      } catch (error) {
        if (active) {
          setStorageNotice(error instanceof Error ? error.message : 'Unable to load community discussions.')
        }
      } finally {
        if (active) setPostsLoaded(true)
      }
    }

    loadFeed()
    return () => { active = false }
  }, [])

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

  const allPosts = useMemo(() => userPosts, [userPosts])
  const visible = useMemo(() => allPosts
    .filter((post) => (topic === 'All topics' || post.tag === topic)
      && `${post.title} ${post.body} ${post.tag} ${post.author}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt)), [allPosts, query, topic])

  const chooseTopic = (tag: string) => { setTopic(tag); setMenuOpen(false) }

  async function createPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = draftTitle.trim()
    const body = draftBody.trim()

    if (title.length < 8) {
      setComposerError('Use at least 8 characters for the title.')
      return
    }
    if (body.length < 30) {
      setComposerError('Add at least 30 characters of detail.')
      return
    }

    setComposerError('')

    try {
      const user = await getCurrentUser()
      if (!user) {
        window.location.assign('/login?next=%2F%3Fcreate%3D1')
        return
      }

      const categoryMap: Record<string, string> = {
        'STRUCTURAL': 'Structural & design',
        'COSTS & BUDGETS': 'Costs & budgets',
        'MATERIALS': 'Materials',
        'PROJECT JOURNAL': 'Project journals',
      }

      const response = await fetch('/api/stories', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          summary: body.slice(0, 260),
          body,
          category: categoryMap[draftTopic] || 'Materials',
          status: 'published',
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.error || 'Your discussion could not be published.')
      }

      const created = mapApiStory(data.story as ApiStory)
      setUserPosts((current) => [created, ...current])
      setAuthenticated(true)
      setTopic('All topics')
      setQuery('')
      setFocusPost(created.id)
      setComposerOpen(false)
      setDraftTitle('')
      setDraftBody('')
      setStorageNotice('')
    } catch (error) {
      setComposerError(error instanceof Error ? error.message : 'Unable to publish your discussion.')
    }
  }

  return <main className="community-app font-sans">
    <header className="feed-header"><button className="feed-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button><Link className="feed-brand" href="/" aria-label="Jengopro home"><span className="feed-brand-icon"><Hammer/></span><IcdboMark/><span>jengo<span>pro</span></span></Link><label className="feed-search"><Search/><span className="sr-only">Search community discussions</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Jengopro"/></label><div className="feed-header-actions">{authenticated ? <><Link className="feed-login" href="/stories">My stories</Link><Link className="feed-signup" href="/dashboard">Dashboard</Link></> : <><Link className="feed-login" href="/login">Log in</Link><Link className="feed-signup" href="/login">Get started</Link></>}</div></header>
    <div className="feed-layout">
      <SiteNavigation open={menuOpen} onCreatePost={() => { setComposerOpen(true); setMenuOpen(false) }}/>
      <section className="feed-main" aria-label={explore ? 'Explore discussions' : 'Home feed'}><div className="feed-intro"><div><span className="feed-kicker">{explore ? 'EXPLORE JENGOPRO' : 'HOME'}</span><h1>{explore ? 'Explore discussions.' : 'Good builds start here.'}</h1><p>Ask questions, share your journey, and learn from the people building with you.</p></div><button className="feed-create" type="button" onClick={() => setComposerOpen((open) => !open)} aria-expanded={composerOpen}><Plus/> <span>Create post</span></button></div>
        <div className="feed-tabs"><button className={topic === 'All topics' ? 'current' : ''} onClick={() => chooseTopic('All topics')}>For you</button><button className={topic === 'PROJECT JOURNAL' ? 'current' : ''} onClick={() => chooseTopic('PROJECT JOURNAL')}>Project journals</button><button className={topic === 'COSTS & BUDGETS' ? 'current' : ''} onClick={() => chooseTopic('COSTS & BUDGETS')}>Costs & budgets</button><span>{explore ? 'EXPLORE FEED' : 'HOME FEED'}</span></div>
        <div className="feed-context"><span>{topic === 'All topics' ? 'Latest discussions' : topics.find((item) => item.tag === topic)?.label}</span><span>{postsLoaded ? 'Published community stories' : 'Loading community stories…'}</span></div>
        {storageNotice && <p className="feed-storage-notice" role="status">{storageNotice}</p>}{!postsLoaded && <p className="feed-storage-notice" role="status">Loading published discussions…</p>}
        {composerOpen && <form className="feed-composer" onSubmit={createPost}><div className="composer-heading"><strong>Start a discussion</strong><button type="button" onClick={() => setComposerOpen(false)} aria-label="Close post composer"><X/></button></div><div className="feed-composer-fields"><label>Title<input value={draftTitle} onChange={(event) => { setDraftTitle(event.target.value); setComposerError('') }} minLength={8} maxLength={140} placeholder="What would you like to discuss?" required/></label><label>Topic<select value={draftTopic} onChange={(event) => setDraftTopic(event.target.value)}>{topics.slice(1).map((item) => <option key={item.tag} value={item.tag}>{item.label}</option>)}</select></label></div><label>Details<textarea value={draftBody} onChange={(event) => { setDraftBody(event.target.value); setComposerError('') }} minLength={30} maxLength={6000} rows={4} placeholder="Add context so the community can help." required/></label>{composerError && <p className="post-feedback" role="alert">{composerError}</p>}<div className="composer-bottom"><small>Published discussions are stored in your JengoPro account.</small><button type="submit">Post discussion</button></div></form>}
        <div aria-live="polite">{visible.length ? visible.map((post) => <FeedPost key={post.id} post={post} focusPost={focusPost === post.id}/>) : <div className="feed-empty"><Search/><h2>No discussions found</h2><p>Try another search or explore all topics.</p><button onClick={() => { setTopic('All topics'); setQuery('') }}>Clear filters</button></div>}</div>
      </section>
      <aside className="feed-right" aria-label="Community information"><div className="join-card"><div className="join-icon"><Users/></div><span className="side-label">WELCOME TO JENGOPRO</span><h2>A better way to build, together.</h2><p>From first questions to final finishes, there is a place for you here.</p><Link href="/login">Join the community <ArrowRight/></Link><small>Already part of Jengopro? <Link href="/login">Log in</Link></small></div><div className="popular-card"><div className="right-heading"><span>POPULAR TOPICS</span><Compass/></div>{topics.slice(1).map((item, index) => <button key={item.tag} onClick={() => chooseTopic(item.tag)}><span className="popular-number">0{index + 1}</span><span className="topic-icon">{item.label.charAt(0)}</span><span><strong>{item.label}</strong><small>Explore discussions</small></span><ChevronRight/></button>)}<button className="see-all" onClick={() => chooseTopic('All topics')}>See all topics <ArrowRight/></button></div><div className="right-footer"><Link href="/explore">Explore</Link><Link href="/resources">Resources</Link><Link href="/events">Events</Link><Link href="/pricing">Pricing</Link><span>Jengopro · Built for better builds.</span></div></aside>
    </div>
  </main>
}
