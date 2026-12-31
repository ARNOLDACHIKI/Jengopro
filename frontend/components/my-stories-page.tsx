'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, BookOpen, Check, Pencil, Plus, Search, Send, ShieldCheck, Trash2, X } from 'lucide-react'
import { AccountLayout } from '@/components/account-pages'
import { getCurrentUser } from '@/lib/auth'

type Story = {
  id: string
  title: string
  summary: string
  content: string
  category: string
  status: 'Draft' | 'Published'
  updated: string
}

type ApiStory = {
  id: string
  title: string
  summary: string
  body: string
  category: string
  status: 'draft' | 'published'
  updatedAt?: string
  createdAt?: string
}

const categories = ['Project planning', 'Costs & budgets', 'Site practice', 'Materials', 'Lessons learned']
const filters = ['All stories', 'Drafts', 'Published'] as const
type StoryFilter = (typeof filters)[number]

async function storyRequest(url: string, method = 'GET', payload?: object) {
  const response = await fetch(url, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: payload ? { 'Content-Type': 'application/json' } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.')
  }

  return data
}

function mapStory(story: ApiStory): Story {
  const date = story.updatedAt || story.createdAt
  return {
    id: story.id,
    title: story.title,
    summary: story.summary,
    content: story.body,
    category: story.category,
    status: story.status === 'published' ? 'Published' : 'Draft',
    updated: date
      ? new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(date))
      : 'Recently',
  }
}

function StoryCard({ story, onToggle, onEdit, onDelete, busy }: {
  story: Story
  onToggle: (id: string) => void
  onEdit: (story: Story) => void
  onDelete: (id: string) => void
  busy: boolean
}) {
  return (
    <article className="my-story-card">
      <div className="my-story-card-copy">
        <div className="my-story-card-meta">
          <span className={story.status === 'Published' ? 'my-story-status published' : 'my-story-status'}>
            {story.status === 'Published' ? <><Check aria-hidden="true" /> Published</> : 'Draft'}
          </span>
          <span>{story.category}</span>
          <span>Updated {story.updated}</span>
        </div>
        <h3>{story.title}</h3>
        <p>{story.summary}</p>
        <details className="my-story-reading">
          <summary>Read story</summary>
          <p>{story.content}</p>
        </details>
      </div>
      <div className="my-story-actions">
        <button type="button" disabled={busy} onClick={() => onToggle(story.id)}>
          {story.status === 'Published' ? 'Move to draft' : 'Publish'}
        </button>
        <button type="button" disabled={busy} onClick={() => onEdit(story)} aria-label={`Edit ${story.title}`}>
          <Pencil aria-hidden="true" /> Edit
        </button>
        <button type="button" disabled={busy} onClick={() => onDelete(story.id)} aria-label={`Delete ${story.title}`}>
          <Trash2 aria-hidden="true" /> Delete
        </button>
      </div>
    </article>
  )
}

export function MyStoriesPage() {
  const router = useRouter()
  const [stories, setStories] = useState<Story[]>([])
  const [filter, setFilter] = useState<StoryFilter>('All stories')
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadStories() {
      try {
        const user = await getCurrentUser()

        if (!user) {
          router.replace('/login?next=%2Fstories')
          return
        }

        const data = await storyRequest('/api/stories/mine')

        if (active) {
          setStories((data.stories || []).map(mapStory))
        }
      } catch (error) {
        if (active) {
          setNotice(error instanceof Error ? error.message : 'Unable to load your stories.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadStories()

    return () => {
      active = false
    }
  }, [router])

  const visibleStories = useMemo(() => stories.filter((story) => {
    const matchesFilter = filter === 'All stories' || story.status === (filter === 'Drafts' ? 'Draft' : 'Published')
    const matchesQuery = `${story.title} ${story.summary} ${story.category}`.toLowerCase().includes(query.trim().toLowerCase())
    return matchesFilter && matchesQuery
  }), [stories, filter, query])

  function startNewStory() {
    setEditingId(null)
    setTitle('')
    setSummary('')
    setContent('')
    setCategory(categories[0])
    setFormOpen(true)
    setNotice('')
  }

  function closeStoryForm() {
    setFormOpen(false)
    setEditingId(null)
    setTitle('')
    setSummary('')
    setContent('')
    setCategory(categories[0])
  }

  function editStory(story: Story) {
    setEditingId(story.id)
    setTitle(story.title)
    setSummary(story.summary)
    setContent(story.content)
    setCategory(story.category)
    setFormOpen(true)
    setNotice('')
  }

  async function saveStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setNotice('')

    try {
      const payload = {
        title: title.trim(),
        summary: summary.trim(),
        body: content.trim(),
        category,
        status: 'draft',
      }

      if (editingId) {
        const data = await storyRequest(`/api/stories/${editingId}`, 'PATCH', payload)
        const updated = mapStory(data.story)
        setStories((current) => current.map((story) => story.id === editingId ? updated : story))
        setNotice('Your story has been updated and saved as a draft.')
      } else {
        const data = await storyRequest('/api/stories', 'POST', payload)
        setStories((current) => [mapStory(data.story), ...current])
        setNotice('Your draft has been saved successfully.')
      }

      closeStoryForm()
      setFilter('All stories')
      setQuery('')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to save your story.')
    } finally {
      setSaving(false)
    }
  }

  async function toggleStory(id: string) {
    const story = stories.find((item) => item.id === id)
    if (!story) return

    setBusyId(id)
    setNotice('')

    try {
      const data = await storyRequest(`/api/stories/${id}`, 'PATCH', {
        title: story.title,
        summary: story.summary,
        body: story.content,
        category: story.category,
        status: story.status === 'Draft' ? 'published' : 'draft',
      })

      const updated = mapStory(data.story)
      setStories((current) => current.map((item) => item.id === id ? updated : item))
      setNotice(updated.status === 'Published' ? 'Your story is now published.' : 'Your story has been moved back to drafts.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to update story status.')
    } finally {
      setBusyId(null)
    }
  }

  async function deleteStory(id: string) {
    if (!window.confirm('Are you sure you want to delete this story?')) return

    setBusyId(id)
    setNotice('')

    try {
      await storyRequest(`/api/stories/${id}`, 'DELETE')
      setStories((current) => current.filter((story) => story.id !== id))
      setNotice('Your story has been deleted.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to delete your story.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <AccountLayout eyebrow="YOUR WRITING" title="My stories" description="Draft and manage the lessons you want to share with the Jengopro community.">
      <div className="my-stories-toolbar">
        <div>
          <span className="eyebrow">STORY WORKSPACE</span>
          <h2>Field notes from your build</h2>
          <p>Keep your ideas together, then share your experience with the wider community.</p>
        </div>
        <button type="button" className="button button-dark" onClick={formOpen ? closeStoryForm : startNewStory} aria-expanded={formOpen}>
          <Plus aria-hidden="true" /> New story
        </button>
      </div>

      {notice && (
        <div className="inline-notice" role="status">
          {notice}
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss message"><X aria-hidden="true" /></button>
        </div>
      )}

      {formOpen && (
        <form className="account-card my-story-editor" onSubmit={saveStory}>
          <div className="account-card-heading">
            <div>
              <span className="eyebrow">{editingId ? 'EDIT YOUR STORY' : 'START A NEW STORY'}</span>
              <h3>{editingId ? 'Shape your story' : 'Write it in your own words'}</h3>
            </div>
            <button type="button" className="feature-icon-button" onClick={closeStoryForm} aria-label="Close story form"><X aria-hidden="true" /></button>
          </div>

          <div className="profile-form-grid">
            <label>Story title
              <input required minLength={8} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="A clear title for your experience" />
            </label>
            <label>Topic
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="form-span">Short introduction
              <textarea required minLength={20} maxLength={280} rows={2} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="What will another builder learn?" />
            </label>
            <label className="form-span">Story
              <textarea required minLength={30} maxLength={6000} rows={6} value={content} onChange={(event) => setContent(event.target.value)} placeholder="Share a lesson, a how-to, or a moment from the work..." />
            </label>
          </div>

          <div className="story-form-actions">
            <button type="button" className="quiet-action" onClick={closeStoryForm}>Cancel</button>
            <button type="submit" className="button button-dark" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update draft' : 'Save draft'} <Send aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      <label className="my-story-search">
        <Search aria-hidden="true" />
        <input aria-label="Search my stories" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your stories" />
      </label>

      <div className="my-story-filters" role="group" aria-label="Filter my stories">
        {filters.map((item) => (
          <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>
        ))}
      </div>

      {loading ? (
        <section className="account-card my-stories-empty"><p>Loading your stories...</p></section>
      ) : visibleStories.length ? (
        <div className="my-story-list">
          {visibleStories.map((story) => (
            <StoryCard key={story.id} story={story} onToggle={toggleStory} onEdit={editStory} onDelete={deleteStory} busy={busyId === story.id || saving} />
          ))}
        </div>
      ) : (
        <section className="account-card my-stories-empty">
          <BookOpen aria-hidden="true" />
          <h3>{stories.length ? 'No stories match those filters' : 'Your story space is ready'}</h3>
          <p>{stories.length ? 'Try another search or choose a different status.' : 'Start with a draft about a decision, lesson, or milestone from your build.'}</p>
          {!stories.length && <button type="button" className="button button-lime" onClick={startNewStory}><Plus aria-hidden="true" /> Start a draft</button>}
        </section>
      )}

      <div className="my-stories-note">
        <ShieldCheck aria-hidden="true" />
        <span>Your stories are saved to your Jengopro account. <Link href="/">Browse the community <ArrowRight aria-hidden="true" /></Link></span>
      </div>
    </AccountLayout>
  )
}
