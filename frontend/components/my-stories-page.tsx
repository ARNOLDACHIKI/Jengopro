'use client'

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, Check, ImagePlus, Pencil, Plus, Search, Send, ShieldCheck, Trash2, X } from 'lucide-react'
import { AccountLayout } from '@/components/account-pages'

type Story = {
  id: string
  title: string
  summary: string
  body: string
  category: string
  hashtags: string[]
  status: 'draft' | 'published'
  updatedAt: string
  hasImage: boolean
}

const categories = ['Questions', 'Project journals', 'Project planning', 'Costs & budgets', 'Site practice', 'Materials', 'Lessons learned']
const filters = ['All stories', 'Drafts', 'Published'] as const
type StoryFilter = (typeof filters)[number]

async function readJson(response: Response) {
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The story request could not be completed.')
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

export function MyStoriesPage() {
  const [stories, setStories] = useState<Story[]>([])
  const [filter, setFilter] = useState<StoryFilter>('All stories')
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingStory, setEditingStory] = useState<Story | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [hashtags, setHashtags] = useState('')
  const [includeImage, setIncludeImage] = useState(false)
  const [imageData, setImageData] = useState('')

  const loadStories = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await readJson(await fetch('/api/stories/mine', { cache: 'no-store' }))
      setStories(result.stories)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load your saved stories.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadStories() }, [loadStories])

  const visibleStories = useMemo(() => stories.filter((story) => {
    const matchesFilter = filter === 'All stories' || story.status === (filter === 'Drafts' ? 'draft' : 'published')
    const matchesQuery = `${story.title} ${story.summary} ${story.category} ${story.hashtags.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase().replace(/^#/, ''))
    return matchesFilter && matchesQuery
  }), [stories, filter, query])

  function startNewStory() {
    setEditingStory(null)
    setTitle('')
    setSummary('')
    setBody('')
    setCategory(categories[0])
    setHashtags('')
    setIncludeImage(false)
    setImageData('')
    setError('')
    setFormOpen(true)
  }

  function editStory(story: Story) {
    setEditingStory(story)
    setTitle(story.title)
    setSummary(story.summary)
    setBody(story.body)
    setCategory(story.category)
    setHashtags(story.hashtags.join(' '))
    setIncludeImage(story.hasImage)
    setImageData('')
    setError('')
    setFormOpen(true)
  }

  async function saveStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await fetch(editingStory ? `/api/stories/${editingStory.id}` : '/api/stories', {
        method: editingStory ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          summary: summary.trim(),
          body: body.trim(),
          category,
          hashtags: hashtags.split(/[,\s]+/).map((tag) => tag.trim().replace(/^#/, '').toLowerCase()).filter(Boolean),
          status: editingStory?.status ?? 'draft',
          ...(includeImage ? imageData ? { imageData } : {} : { imageData: null }),
        }),
      })
      await readJson(response)
      setNotice(editingStory ? 'Your story changes are saved.' : 'Draft saved to your account.')
      setFormOpen(false)
      setEditingStory(null)
      await loadStories()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Your story could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  async function toggleStory(story: Story) {
    setBusy(true)
    setError('')
    try {
      await readJson(await fetch(`/api/stories/${story.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: story.title, summary: story.summary, body: story.body, category: story.category, hashtags: story.hashtags, status: story.status === 'draft' ? 'published' : 'draft' }),
      }))
      setNotice(story.status === 'draft' ? 'Story published for the community.' : 'Story moved back to drafts.')
      await loadStories()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Story status could not be updated.')
    } finally {
      setBusy(false)
    }
  }

  async function deleteStory(story: Story) {
    if (!window.confirm(`Remove "${story.title}" from your stories?`)) return
    setBusy(true)
    setError('')
    try {
      await readJson(await fetch(`/api/stories/${story.id}`, { method: 'DELETE' }))
      setNotice('Story removed from your list.')
      await loadStories()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Story could not be removed.')
    } finally {
      setBusy(false)
    }
  }

  async function chooseImage(file?: File) {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 4 * 1024 * 1024) {
      setError('Choose a JPG, PNG, or WebP image smaller than 4 MB.')
      return
    }
    try {
      setImageData(await readImage(file))
      setError('')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not read the selected image.')
    }
  }

  function closeForm() {
    setFormOpen(false)
    setEditingStory(null)
    setIncludeImage(false)
    setImageData('')
  }

  return <AccountLayout eyebrow="YOUR WRITING" title="My stories" description="Draft and manage the lessons you want to share with the Jengopro community.">
    <div className="my-stories-toolbar"><div><span className="eyebrow">STORY WORKSPACE</span><h2>Field notes from your build</h2><p>Saved drafts and published stories stay in your account until you remove them.</p></div><button type="button" className="button button-dark" onClick={formOpen ? closeForm : startNewStory} aria-expanded={formOpen}><Plus aria-hidden="true" /> New story</button></div>
    {notice && <div className="inline-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss message"><X aria-hidden="true" /></button></div>}
    {error && <p className="story-feed-error" role="alert">{error}</p>}
    {formOpen && <form className="account-card my-story-editor" onSubmit={saveStory}>
      <div className="account-card-heading"><div><span className="eyebrow">{editingStory ? 'EDIT YOUR STORY' : 'START A NEW STORY'}</span><h3>{editingStory ? 'Shape your story' : 'Write it in your own words'}</h3></div><button type="button" className="feature-icon-button" onClick={closeForm} aria-label="Close story form"><X aria-hidden="true" /></button></div>
      <div className="profile-form-grid"><label>Story title<input required minLength={8} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="A clear title for your experience" /></label><label>Topic<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="form-span">Short introduction<textarea required minLength={20} maxLength={280} rows={2} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="What will another builder learn?" /></label><label className="form-span">Story<textarea required minLength={30} maxLength={6000} rows={6} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Share a lesson, a how-to, or a moment from the work..." /></label><label className="form-span">Hashtags<input maxLength={200} value={hashtags} onChange={(event) => setHashtags(event.target.value)} placeholder="#building-costs #materials" /><small>Separate tags with spaces or commas. Hashtags in the story text are detected too.</small></label></div>
      <div className="story-image-toggle-row"><button type="button" className={`story-image-toggle ${includeImage ? 'active' : ''}`} role="switch" aria-checked={includeImage} onClick={() => { setIncludeImage((value) => !value); if (includeImage) setImageData('') }}><span/>{includeImage ? 'Add an image: on' : 'Add an image: off'}</button><span>Optional image (JPG, PNG or WebP; up to 4 MB)</span></div>
      {includeImage && <label className="story-image-picker"><ImagePlus/> Choose an image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void chooseImage(event.target.files?.[0])}/></label>}
      {imageData && <img className="story-image-preview" src={imageData} alt="Story image preview"/>}
      <div className="story-form-actions"><button type="button" className="quiet-action" onClick={closeForm}>Cancel</button><button type="submit" className="button button-dark" disabled={busy}>{busy ? 'Saving…' : editingStory ? 'Save changes' : 'Save draft'} <Send aria-hidden="true" /></button></div>
    </form>}
    <label className="my-story-search"><Search aria-hidden="true" /><input aria-label="Search my stories" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your stories" /></label>
    <div className="my-story-filters" role="group" aria-label="Filter my stories">{filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
    {loading ? <p className="admin-console-empty">Loading your saved stories…</p> : visibleStories.length ? <div className="my-story-list">{visibleStories.map((story) => <article className="my-story-card" key={story.id}>
      <div className="my-story-card-copy"><div className="my-story-card-meta"><span className={story.status === 'published' ? 'my-story-status published' : 'my-story-status'}>{story.status === 'published' ? <><Check aria-hidden="true" /> Published</> : 'Draft'}</span><span>{story.category}</span><span>Updated {new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(story.updatedAt))}</span>{story.hasImage && <span>Image attached</span>}</div><h3>{story.title}</h3><p>{story.summary}</p>{story.hashtags.length > 0 && <p className="community-story-tags">{story.hashtags.map((tag) => <span key={tag}>#{tag}</span>)}</p>}<details className="my-story-reading"><summary>Read story</summary><p>{story.body}</p></details></div>
      <div className="my-story-actions"><button type="button" disabled={busy} onClick={() => void toggleStory(story)}>{story.status === 'draft' ? 'Publish' : 'Move to draft'}</button><button type="button" onClick={() => editStory(story)} aria-label={`Edit ${story.title}`}><Pencil aria-hidden="true" /> Edit</button><button type="button" disabled={busy} onClick={() => void deleteStory(story)} aria-label={`Delete ${story.title}`}><Trash2 aria-hidden="true" /> Delete</button></div>
    </article>)}</div> : <section className="account-card my-stories-empty"><BookOpen aria-hidden="true" /><h3>{stories.length ? 'No stories match those filters' : 'Your story space is ready'}</h3><p>{stories.length ? 'Try another search or choose a different status.' : 'Start with a draft about a decision, lesson, or milestone from your build.'}</p>{!stories.length && <button type="button" className="button button-lime" onClick={startNewStory}><Plus aria-hidden="true" /> Start a story</button>}</section>}
    <div className="my-stories-note"><ShieldCheck aria-hidden="true" /><span>Published stories are visible in the <Link href="/community">community</Link> and journal. You can edit or remove your own stories at any time.</span></div>
  </AccountLayout>
}
