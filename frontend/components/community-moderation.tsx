'use client'

import { useCallback, useEffect, useState } from 'react'
import { MessageCircle, RefreshCw, Trash2 } from 'lucide-react'

type AdminStory = { id: string; title: string; summary: string; category: string; author: string; status: string; createdAt: string; commentCount: number }
type AdminComment = { id: string; body: string; author: string; createdAt: string }

async function readJson(response: Response) {
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The moderation request could not be completed.')
  return result
}

export function CommunityModeration() {
  const [stories, setStories] = useState<AdminStory[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [comments, setComments] = useState<AdminComment[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadStories = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await readJson(await fetch('/api/admin/stories', { cache: 'no-store' }))
      setStories(result.stories)
      setSelectedId((current) => result.stories.some((story: AdminStory) => story.id === current) ? current : result.stories[0]?.id ?? '')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load community stories.')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadComments = useCallback(async (storyId: string) => {
    try {
      const result = await readJson(await fetch(`/api/admin/stories/${storyId}/comments`, { cache: 'no-store' }))
      setComments(result.comments)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load replies.')
    }
  }, [])

  useEffect(() => { void loadStories() }, [loadStories])
  useEffect(() => {
    setComments([])
    if (selectedId) void loadComments(selectedId)
  }, [selectedId, loadComments])

  async function removeStory(story: AdminStory) {
    if (!window.confirm(`Remove "${story.title}" from the community?`)) return
    setBusy(true)
    setError('')
    try {
      await readJson(await fetch(`/api/admin/stories/${story.id}`, { method: 'DELETE' }))
      setNotice('Story removed from public feeds.')
      await loadStories()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not remove the story.')
    } finally {
      setBusy(false)
    }
  }

  async function removeComment(comment: AdminComment) {
    if (!selectedId || !window.confirm(`Remove ${comment.author}’s reply?`)) return
    setBusy(true)
    setError('')
    try {
      await readJson(await fetch(`/api/admin/stories/${selectedId}/comments/${comment.id}`, { method: 'DELETE' }))
      setNotice('Reply removed from the discussion.')
      await loadComments(selectedId)
      await loadStories()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not remove the reply.')
    } finally {
      setBusy(false)
    }
  }

  const selected = stories.find((story) => story.id === selectedId)
  return <section className="admin-console-panel community-moderation">
    <div className="admin-console-panel-heading"><div><h2>Community story moderation</h2><p>Remove inappropriate stories or individual replies. Removed content is retained for audit.</p></div><button type="button" className="admin-create-content" onClick={() => void loadStories()} disabled={loading}><RefreshCw/>{loading ? 'Loading…' : 'Refresh'}</button></div>
    {error && <p className="admin-console-error" role="alert">{error}</p>}
    {notice && <p className="admin-console-notice" role="status">{notice}</p>}
    {loading && !stories.length ? <p className="admin-console-empty">Loading community stories…</p> : stories.length ? <div className="moderation-layout">
      <div className="moderation-story-list">{stories.map((story) => <article className={selectedId === story.id ? 'selected' : ''} key={story.id}>
        <button type="button" className="moderation-story-select" onClick={() => setSelectedId(story.id)}><span className="admin-content-type">{story.category} · {story.status}</span><strong>{story.title}</strong><small>By {story.author} · {story.commentCount} replies</small></button>
        <button type="button" className="admin-delete-content" aria-label={`Remove ${story.title}`} disabled={busy} onClick={() => void removeStory(story)}><Trash2/></button>
      </article>)}</div>
      {selected && <div className="moderation-replies"><header><MessageCircle/><div><strong>Replies to “{selected.title}”</strong><small>{selected.author} · {selected.category}</small></div></header>
        {comments.length ? comments.map((comment) => <article key={comment.id}><div><strong>{comment.author}</strong><small>{new Date(comment.createdAt).toLocaleString()}</small><p>{comment.body}</p></div><button type="button" className="admin-delete-content" aria-label={`Remove reply by ${comment.author}`} disabled={busy} onClick={() => void removeComment(comment)}><Trash2/></button></article>) : <p className="admin-console-empty">No replies on this story yet.</p>}
      </div>}
    </div> : <p className="admin-console-empty">No published community stories to moderate.</p>}
  </section>
}
