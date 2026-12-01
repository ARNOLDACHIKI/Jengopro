'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Activity, ArrowRight, BadgeCheck, BookOpen, Heart, ImagePlus, MessageCircle, Repeat2, Search, Send, Share2 } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'

type Story = {
  id: string
  title: string
  summary: string
  body: string
  category: string
  hashtags: string[]
  status: 'draft' | 'published'
  createdAt: string
  authorId: string
  author: string
  hasImage: boolean
  likeCount: number
  repostCount: number
  commentCount: number
  viewCount: number
  likedByMe: boolean
  repostedByMe: boolean
}
type Comment = { id: string; body: string; createdAt: string; authorId: string; author: string }
type CommunityOverview = {
  members: number
  discussions: number
  replies: number
  onlineProfessionalCount: number
  topics: { topic: string; postCount: number }[]
  onlineProfessionals: { id: string; fullName: string; occupation: string; lastSeenAt: string }[]
}

const storyCategories = ['Questions', 'Project journals', 'Project planning', 'Costs & budgets', 'Site practice', 'Materials', 'Lessons learned']
const discussionFilters = ['All topics', 'Questions', 'Project journals', 'Cost & budgets', 'Materials']

async function readJson(response: Response) {
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read the selected image.'))
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.readAsDataURL(file)
  })
}

export function CommunityStoryFeed({ variant = 'stories' }: { variant?: 'stories' | 'community' }) {
  const { user } = useAuth()
  const [stories, setStories] = useState<Story[]>([])
  const [overview, setOverview] = useState<CommunityOverview | null>(null)
  const [comments, setComments] = useState<Record<string, Comment[]>>({})
  const [expanded, setExpanded] = useState<string[]>([])
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const [formOpen, setFormOpen] = useState(false)
  const [includeImage, setIncludeImage] = useState(false)
  const [imageData, setImageData] = useState('')
  const [category, setCategory] = useState(storyCategories[0])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [shareStory, setShareStory] = useState<Story | null>(null)
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [filter, setFilter] = useState('All topics')
  const [sort, setSort] = useState<'newest' | 'popular'>('newest')
  const viewedStories = useRef(new Set<string>())
  const viewerIdRef = useRef('')
  const storiesUrl = variant === 'community' && debouncedQuery.trim()
    ? `/api/stories?q=${encodeURIComponent(debouncedQuery.trim())}`
    : '/api/stories'

  const getViewerId = useCallback(() => {
    if (viewerIdRef.current) return viewerIdRef.current
    try {
      let viewerId = window.localStorage.getItem('jengopro-community-viewer-id') ?? ''
      if (!/^[0-9a-f-]{36}$/i.test(viewerId)) {
        viewerId = window.crypto.randomUUID()
        window.localStorage.setItem('jengopro-community-viewer-id', viewerId)
      }
      viewerIdRef.current = viewerId
    } catch {
      viewerIdRef.current = window.crypto.randomUUID()
    }
    return viewerIdRef.current
  }, [])

  const recordStoryView = useCallback((story: Story) => {
    if (viewedStories.current.has(story.id)) return
    viewedStories.current.add(story.id)
    void fetch(`/api/stories/${story.id}/view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ viewerId: getViewerId() }),
    })
      .then(readJson)
      .then((result) => setStories((current) => current.map((item) => item.id === story.id ? { ...item, viewCount: result.viewCount } : item)))
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : 'Could not record the story view.'))
  }, [getViewerId])

  const loadStories = useCallback(async () => {
    const result = await readJson(await fetch(storiesUrl, { cache: 'no-store' }))
    setStories(result.stories)
  }, [storiesUrl])

  useEffect(() => {
    let active = true
    const refresh = async () => {
      try {
        const result = await readJson(await fetch(storiesUrl, { cache: 'no-store' }))
        if (active) {
          setStories(result.stories)
        }
      } catch (requestError) {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Could not load community stories.')
      }
    }
    void refresh()
    const timer = window.setInterval(() => void refresh(), 5000)
    return () => { active = false; window.clearInterval(timer) }
  }, [storiesUrl])

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 250)
    return () => window.clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      stories.forEach(recordStoryView)
      return
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        const storyId = (entry.target as HTMLElement).dataset.communityStoryId
        const story = stories.find((item) => item.id === storyId)
        if (story) recordStoryView(story)
      }
    }, { threshold: 0.05 })
    document.querySelectorAll<HTMLElement>('.community-story-card[data-community-story-id]').forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [stories, recordStoryView])

  useEffect(() => {
    let active = true
    const refreshOverview = async () => {
      try {
        if (user?.role === 'contractor') {
          await readJson(await fetch('/api/community/presence', { method: 'POST' }))
        }
        const result = await readJson(await fetch('/api/community/overview', { cache: 'no-store' }))
        if (active) setOverview(result)
      } catch (requestError) {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Could not load live community details.')
      }
    }
    void refreshOverview()
    const timer = window.setInterval(() => void refreshOverview(), 60_000)
    return () => { active = false; window.clearInterval(timer) }
  }, [user?.role])

  useEffect(() => {
    const timers = expanded.map((storyId) => window.setInterval(() => {
      void fetch(`/api/stories/${storyId}/comments`, { cache: 'no-store' })
        .then(readJson)
        .then((result) => setComments((current) => ({ ...current, [storyId]: result.comments })))
        .catch((requestError) => setError(requestError instanceof Error ? requestError.message : 'Could not refresh comments.'))
    }, 5000))
    return () => timers.forEach((timer) => window.clearInterval(timer))
  }, [expanded])

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user) return
    setBusy(true)
    setError('')
    const form = event.currentTarget
    const formData = new FormData(form)
    try {
      await readJson(await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.get('title'),
          summary: formData.get('summary'),
          body: formData.get('body'),
          category,
          hashtags: String(formData.get('hashtags') ?? '').split(/[,\s]+/).map((tag) => tag.trim().replace(/^#/, '').toLowerCase()).filter(Boolean),
          imageData: includeImage ? imageData : null,
          status: 'published',
        }),
      }))
      await loadStories()
      form.reset()
      setImageData('')
      setIncludeImage(false)
      setFormOpen(false)
      setNotice('Your story is published and saved for the community.')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Your story could not be published.')
    } finally {
      setBusy(false)
    }
  }

  async function toggleInteraction(story: Story, action: 'like' | 'repost') {
    if (!user) {
      setError('Sign in to like or repost a story.')
      return
    }
    try {
      const result = await readJson(await fetch(`/api/stories/${story.id}/${action}`, { method: 'POST' }))
      setStories((current) => current.map((item) => item.id === story.id ? {
        ...item,
        likeCount: result.likeCount,
        repostCount: result.repostCount,
        likedByMe: action === 'like' ? result.active : item.likedByMe,
        repostedByMe: action === 'repost' ? result.active : item.repostedByMe,
      } : item))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'That interaction could not be saved.')
    }
  }

  async function openComments(storyId: string) {
    const isOpen = expanded.includes(storyId)
    setExpanded((current) => isOpen ? current.filter((id) => id !== storyId) : [...current, storyId])
    if (!isOpen) {
      try {
        const result = await readJson(await fetch(`/api/stories/${storyId}/comments`, { cache: 'no-store' }))
        setComments((current) => ({ ...current, [storyId]: result.comments }))
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'Could not load comments.')
      }
    }
  }

  async function addComment(event: FormEvent<HTMLFormElement>, storyId: string) {
    event.preventDefault()
    const body = commentDrafts[storyId]?.trim() ?? ''
    if (!user) {
      setError('Sign in to comment on a story.')
      return
    }
    try {
      const result = await readJson(await fetch(`/api/stories/${storyId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      }))
      setComments((current) => ({ ...current, [storyId]: [...(current[storyId] ?? []), result.comment] }))
      setStories((current) => current.map((story) => story.id === storyId ? { ...story, commentCount: story.commentCount + 1 } : story))
      setCommentDrafts((current) => ({ ...current, [storyId]: '' }))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Your comment could not be saved.')
    }
  }

  async function share(story: Story, service: 'whatsapp' | 'x' | 'facebook' | 'linkedin' | 'native' | 'copy') {
    const url = `${window.location.origin}/${variant === 'community' ? 'community' : 'blog'}#story-${story.id}`
    const title = story.title
    const hashtags = story.hashtags.map((tag) => `#${tag}`).join(' ')
    const shareText = [title, hashtags].filter(Boolean).join(' ')
    if (service === 'native' && navigator.share) {
      try {
        await navigator.share({ title, text: [story.summary, hashtags].filter(Boolean).join(' '), url })
      } catch (requestError) {
        if (requestError instanceof Error && requestError.name !== 'AbortError') {
          setError('Could not open the device share menu.')
        }
      }
      setShareStory(null)
      return
    }
    const shareUrl = service === 'whatsapp' ? `https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`
      : service === 'x' ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`
      : service === 'facebook' ? `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
      : service === 'linkedin' ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
      : ''
    if (service === 'native') {
      await share(story, 'copy')
      return
    }
    if (service === 'copy') {
      try {
        await navigator.clipboard.writeText(url)
        setNotice('Story link copied.')
      } catch {
        setError('Could not copy the story link. Try sharing with another app.')
      }
      return
    }
    window.open(shareUrl, '_blank', 'noopener,noreferrer')
    setShareStory(null)
  }

  async function chooseImage(file?: File) {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Choose an image smaller than 4 MB.')
      return
    }
    try {
      setImageData(await readImage(file))
      setError('')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not read the selected image.')
    }
  }

  const visibleStories = useMemo(() => {
    const term = query.trim().toLowerCase().replace(/^#/, '')
    return [...stories].filter((story) => {
      const category = story.category.toLowerCase()
      const matchesFilter = filter === 'All topics'
        || (filter === 'Questions' && category.includes('question'))
        || (filter === 'Project journals' && category.includes('journal'))
        || (filter === 'Cost & budgets' && (category.includes('cost') || story.hashtags.some((tag) => tag.includes('cost'))))
        || (filter === 'Materials' && category.includes('material'))
      const content = `${story.title} ${story.summary} ${story.body} ${story.category} ${story.hashtags.join(' ')}`.toLowerCase()
      return matchesFilter && (!term || content.includes(term))
    }).sort((a, b) => sort === 'newest'
      ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      : (b.viewCount + b.likeCount * 3 + b.commentCount * 2 + b.repostCount * 2) - (a.viewCount + a.likeCount * 3 + a.commentCount * 2 + a.repostCount * 2))
  }, [stories, query, filter, sort])

  const communityView = variant === 'community'
  return <section className={`community-story-feed${communityView ? ' community-discussion-board' : ''}`} id="community-stories">
    {!communityView && <div className="story-feed-heading">
      <div><span className="eyebrow">JENGOPRO COMMUNITY</span><h2>Stories from the people building.</h2><p>Published stories are saved and shared across the community.</p></div>
      {user ? <button className="button button-dark" type="button" onClick={() => setFormOpen((open) => !open)}><BookOpen/> {formOpen ? 'Close editor' : 'Write a story'}</button> : <Link className="button button-dark" href="/login">Sign in to share <ArrowRight/></Link>}
    </div>}
    {notice && <p className="story-feed-notice" role="status">{notice}</p>}
    {error && <p className="story-feed-error" role="alert">{error}</p>}
    {formOpen && <form className="story-publish-form" onSubmit={publish}>
      <h3>Share a discussion or construction story</h3>
      <label>Title<input name="title" required minLength={8} maxLength={140} placeholder="A clear title for your experience or question"/></label>
      <label>Topic<select value={category} onChange={(event) => setCategory(event.target.value)}>{storyCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Short introduction<textarea name="summary" required minLength={20} maxLength={280} rows={2} placeholder="What will another builder learn?"/></label>
      <label>Your story or question<textarea name="body" required minLength={30} maxLength={6000} rows={7} placeholder="Share a lesson, a question, a how-to, or a moment from the work..."/></label>
      <label>Hashtags<input name="hashtags" maxLength={200} placeholder="#building-costs #materials" aria-describedby="hashtag-hint"/></label>
      <small id="hashtag-hint">Separate tags with spaces or commas. Tags in your story text are also detected automatically.</small>
      <div className="story-image-toggle-row"><button type="button" className={`story-image-toggle ${includeImage ? 'active' : ''}`} role="switch" aria-checked={includeImage} onClick={() => { setIncludeImage((value) => !value); if (includeImage) setImageData('') }}><span/>{includeImage ? 'Add an image: on' : 'Add an image: off'}</button><span>Optional image (JPG, PNG or WebP; up to 4 MB)</span></div>
      {includeImage && <label className="story-image-picker"><ImagePlus/> Choose an image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void chooseImage(event.target.files?.[0])}/></label>}
      {includeImage && imageData && <img className="story-image-preview" src={imageData} alt="Story image preview"/>}
      <div className="story-publish-actions"><span>Shared with all Jengopro community members.</span><button className="button button-dark" type="submit" disabled={busy}>{busy ? 'Publishing…' : 'Publish'} <Send/></button></div>
    </form>}
    {communityView && <div className="community-toolbar">
      <div className="community-tabs" role="group" aria-label="Filter community topics">
        {discussionFilters.map((item) => <button className={filter === item ? 'community-tab active' : 'community-tab'} key={item} onClick={() => setFilter(item)}>{item}</button>)}
      </div>
      <label className="community-search"><Search/><input value={query} maxLength={120} onChange={(event) => setQuery(event.target.value)} aria-label="Search discussions" placeholder="Search discussions"/></label>
    </div>}
    {communityView ? <div className="community-columns">
      <main className="question-feed">
        <div className="feed-heading"><span>{query ? `${visibleStories.length} SEARCH RESULTS` : 'RECENT DISCUSSIONS'}</span><button type="button" onClick={() => setSort((current) => current === 'newest' ? 'popular' : 'newest')}>{sort === 'newest' ? 'Newest' : 'Popular'} <Activity/></button></div>
        {user ? <button className="community-start-discussion" type="button" onClick={() => setFormOpen((open) => !open)}><BookOpen/>{formOpen ? 'Close discussion editor' : 'Start a discussion or share a story'}<ArrowRight/></button> : <Link className="community-start-discussion" href="/login"><BookOpen/> Sign in to start a discussion <ArrowRight/></Link>}
        {visibleStories.length ? <div className="community-stories-list">{visibleStories.map((story) => <article className="community-story-card question-card" id={`story-${story.id}`} data-community-story-id={story.id} key={story.id}>
          {story.hasImage && <img className="community-story-image" src={`/api/stories/${story.id}/image`} alt={`Image for ${story.title}`} loading="lazy"/>}
          <div className="community-story-body question-content">
            <div className="community-story-meta question-topline"><span>{story.category}</span><time>{new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(story.createdAt))}</time></div>
            <h3>{story.title}</h3><p className="community-story-summary">{story.summary}</p><p className="community-story-text">{story.body}</p>
            {!!story.hashtags.length && <div className="community-story-tags">{story.hashtags.map((tag) => <button type="button" key={tag} onClick={() => setQuery(`#${tag}`)}>#{tag}</button>)}</div>}
            <div className="community-story-byline question-byline"><span className="story-author-avatar">{story.author.slice(0, 1).toUpperCase()}</span><strong>{story.author}</strong><span>·</span><time>{new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(story.createdAt))}</time></div>
            <div className="community-story-actions question-actions">
              <button type="button" className={story.likedByMe ? 'active' : ''} aria-pressed={story.likedByMe} onClick={() => void toggleInteraction(story, 'like')}><Heart fill={story.likedByMe ? 'currentColor' : 'none'}/>{story.likeCount} likes</button>
              <button type="button" onClick={() => void openComments(story.id)}><MessageCircle/>{story.commentCount} replies</button>
              <button type="button" className={story.repostedByMe ? 'active' : ''} aria-pressed={story.repostedByMe} onClick={() => void toggleInteraction(story, 'repost')}><Repeat2/>{story.repostCount} reposts</button>
              <button type="button" onClick={() => setShareStory(shareStory?.id === story.id ? null : story)}><Share2/> Share</button>
              <span><Activity/>{story.viewCount.toLocaleString('en-KE')} views</span>
            </div>
            {shareStory?.id === story.id && <div className="community-share-options" aria-label="Share story"><button type="button" onClick={() => void share(story, 'whatsapp')}>WhatsApp</button><button type="button" onClick={() => void share(story, 'x')}>X</button><button type="button" onClick={() => void share(story, 'facebook')}>Facebook</button><button type="button" onClick={() => void share(story, 'linkedin')}>LinkedIn</button><button type="button" onClick={() => void share(story, 'native')}>More apps</button><button type="button" onClick={() => void share(story, 'copy')}>Copy link</button></div>}
            {expanded.includes(story.id) && <div className="community-story-comments"><h4>Replies <span>Refreshes automatically</span></h4>{(comments[story.id] ?? []).map((comment) => <div className="community-story-comment" key={comment.id}><strong>{comment.author}</strong><p>{comment.body}</p><time>{new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(comment.createdAt))}</time></div>)}{!comments[story.id]?.length && <p className="story-no-comments">No replies yet. Start the conversation.</p>}<form onSubmit={(event) => void addComment(event, story.id)}><input aria-label="Write a comment" maxLength={2000} value={commentDrafts[story.id] ?? ''} onChange={(event) => setCommentDrafts((current) => ({ ...current, [story.id]: event.target.value }))} placeholder={user ? 'Add a thoughtful reply…' : 'Sign in to join the conversation'} disabled={!user}/><button type="submit" aria-label="Post comment" disabled={!user || !commentDrafts[story.id]?.trim()}><Send/></button></form></div>}
          </div>
        </article>)}</div> : <div className="story-feed-empty"><BookOpen/><strong>{stories.length ? 'No discussions match your search' : 'No community discussions yet'}</strong><span>{stories.length ? 'Try another phrase, hashtag, or topic.' : 'Be the first to ask a question or share a project lesson.'}</span></div>}
      </main>
      <aside className="community-sidebar">
        <section className="sidebar-box"><div className="sidebar-box-title"><span>POPULAR TOPICS</span><span>{overview?.topics.length ?? '—'}</span></div>
          {overview?.topics.length ? overview.topics.map((topic) => <button className="popular-topic" type="button" key={topic.topic} onClick={() => setQuery(`#${topic.topic}`)}><span>#{topic.topic}</span><small>{topic.postCount.toLocaleString('en-KE')} {topic.postCount === 1 ? 'post' : 'posts'}</small></button>) : <p className="community-sidebar-empty">{overview ? 'Topics appear as the community shares stories.' : 'Loading topics…'}</p>}
        </section>
        <section className="sidebar-box pro-answers"><div className="sidebar-box-title"><span>VERIFIED PROS ONLINE</span><span className="online-indicator"/></div>
          {overview?.onlineProfessionals.length ? overview.onlineProfessionals.map((pro) => <div className="online-pro" key={pro.id}><span className="mini-avatar">{pro.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span><strong>{pro.fullName}</strong><small>{pro.occupation}</small></span><BadgeCheck aria-label="Verified professional"/></div>) : <p className="community-sidebar-empty">{overview ? 'No verified pros active in the last five minutes.' : 'Checking verified pros…'}</p>}
          <Link href="/pros">Meet the pros <ArrowRight/></Link>
        </section>
      </aside>
    </div> : <div className="community-stories-list">{stories.length ? stories.map((story) => <article className="community-story-card" id={`story-${story.id}`} data-community-story-id={story.id} key={story.id}>
      {story.hasImage && <img className="community-story-image" src={`/api/stories/${story.id}/image`} alt={`Image for ${story.title}`} loading="lazy"/>}
      <div className="community-story-body"><div className="community-story-meta"><span>{story.category}</span><time>{new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(story.createdAt))}</time></div><h3>{story.title}</h3><p className="community-story-summary">{story.summary}</p><p className="community-story-text">{story.body}</p><div className="community-story-tags">{story.hashtags.map((tag) => <button type="button" key={tag} onClick={() => setQuery(`#${tag}`)}>#{tag}</button>)}</div><div className="community-story-byline"><span className="story-author-avatar">{story.author.slice(0, 1).toUpperCase()}</span><strong>{story.author}</strong><span>·</span><span>{Math.max(1, Math.ceil(story.body.split(/\s+/).length / 190))} min read</span></div>
        <div className="community-story-actions"><button type="button" className={story.likedByMe ? 'active' : ''} aria-pressed={story.likedByMe} onClick={() => void toggleInteraction(story, 'like')}><Heart fill={story.likedByMe ? 'currentColor' : 'none'}/>{story.likeCount} Like</button><button type="button" onClick={() => void openComments(story.id)}><MessageCircle/>{story.commentCount} Comment</button><button type="button" className={story.repostedByMe ? 'active' : ''} aria-pressed={story.repostedByMe} onClick={() => void toggleInteraction(story, 'repost')}><Repeat2/>{story.repostCount} Repost</button><button type="button" onClick={() => setShareStory(shareStory?.id === story.id ? null : story)}><Share2/> Share</button><span><Activity/>{story.viewCount} views</span></div>
        {shareStory?.id === story.id && <div className="community-share-options" aria-label="Share story"><button type="button" onClick={() => void share(story, 'whatsapp')}>WhatsApp</button><button type="button" onClick={() => void share(story, 'x')}>X</button><button type="button" onClick={() => void share(story, 'facebook')}>Facebook</button><button type="button" onClick={() => void share(story, 'linkedin')}>LinkedIn</button><button type="button" onClick={() => void share(story, 'native')}>More apps</button><button type="button" onClick={() => void share(story, 'copy')}>Copy link</button></div>}
        {expanded.includes(story.id) && <div className="community-story-comments"><h4>Comments <span>Refreshes automatically</span></h4>{(comments[story.id] ?? []).map((comment) => <div className="community-story-comment" key={comment.id}><strong>{comment.author}</strong><p>{comment.body}</p><time>{new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(comment.createdAt))}</time></div>)}{!comments[story.id]?.length && <p className="story-no-comments">No comments yet. Start the conversation.</p>}<form onSubmit={(event) => void addComment(event, story.id)}><input aria-label="Write a comment" maxLength={2000} value={commentDrafts[story.id] ?? ''} onChange={(event) => setCommentDrafts((current) => ({ ...current, [story.id]: event.target.value }))} placeholder={user ? 'Add a thoughtful comment…' : 'Sign in to join the conversation'} disabled={!user}/><button type="submit" aria-label="Post comment" disabled={!user || !commentDrafts[story.id]?.trim()}><Send/></button></form></div>}
      </div>
    </article>) : <div className="story-feed-empty"><BookOpen/><strong>No community stories yet</strong><span>Be the first to share a lesson or project milestone.</span></div>}</div>}
  </section>
}
