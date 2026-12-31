'use client'

import { useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, Check, Pencil, Plus, Search, Send, ShieldCheck, Trash2, X } from 'lucide-react'
import { AccountLayout } from '@/components/account-pages'

type Story = {
  id: string
  title: string
  summary: string
  content: string
  category: string
  status: 'Draft' | 'Published'
  updated: string
}

const categories = ['Project planning', 'Costs & budgets', 'Site practice', 'Materials', 'Lessons learned']
const filters = ['All stories', 'Drafts', 'Published'] as const

type StoryFilter = (typeof filters)[number]

function StoryCard({ story, onToggle, onEdit, onDelete }: { story: Story; onToggle: (id: string) => void; onEdit: (story: Story) => void; onDelete: (id: string) => void }) {
  return <article className="my-story-card"><div className="my-story-card-copy"><div className="my-story-card-meta"><span className={story.status === 'Published' ? 'my-story-status published' : 'my-story-status'}>{story.status === 'Published' ? <><Check aria-hidden="true" /> Published in preview</> : 'Draft'}</span><span>{story.category}</span><span>Updated {story.updated}</span></div><h3>{story.title}</h3><p>{story.summary}</p><details className="my-story-reading"><summary>Read story</summary><p>{story.content}</p></details></div><div className="my-story-actions"><button type="button" onClick={() => onToggle(story.id)}>{story.status === 'Published' ? 'Move to draft' : 'Mark published'}</button><button type="button" onClick={() => onEdit(story)} aria-label={`Edit ${story.title}`}><Pencil aria-hidden="true" /> Edit</button><button type="button" onClick={() => onDelete(story.id)} aria-label={`Delete ${story.title}`}><Trash2 aria-hidden="true" /> Delete</button></div></article>
}

export function MyStoriesPage() {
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
  }

  function saveStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const updated = new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date())
    if (editingId) {
      setStories((current) => current.map((story) => story.id === editingId ? { ...story, title: title.trim(), summary: summary.trim(), content: content.trim(), category, status: 'Draft', updated } : story))
      setNotice('Story updated as a draft in this preview.')
    } else {
      const story: Story = {
        id: crypto.randomUUID(),
        title: title.trim(),
        summary: summary.trim(),
        content: content.trim(),
        category,
        status: 'Draft',
        updated,
      }
      setStories((current) => [story, ...current])
      setNotice('Draft added to this preview. It will reset when you leave or refresh the page.')
    }
    setEditingId(null)
    setTitle('')
    setSummary('')
    setContent('')
    setCategory(categories[0])
    setFilter('All stories')
    setQuery('')
    setFormOpen(false)
  }

  function toggleStory(id: string) {
    setStories((current) => current.map((story) => story.id === id ? { ...story, status: story.status === 'Draft' ? 'Published' : 'Draft' } : story))
    setNotice('Story status updated in this preview only.')
  }

  function deleteStory(id: string) {
    setStories((current) => current.filter((story) => story.id !== id))
    setNotice('Story removed from this preview.')
  }

  return <AccountLayout eyebrow="YOUR WRITING" title="My stories" description="Draft and manage the lessons you want to share with the Jengopro community.">
    <div className="my-stories-toolbar"><div><span className="eyebrow">STORY WORKSPACE</span><h2>Field notes from your build</h2><p>Keep your ideas together, then mark a story ready to share with the wider community.</p></div><button type="button" className="button button-dark" onClick={formOpen ? closeStoryForm : startNewStory} aria-expanded={formOpen}><Plus aria-hidden="true" /> New story</button></div>
    {notice && <div className="inline-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss message"><X aria-hidden="true" /></button></div>}
    {formOpen && <form className="account-card my-story-editor" onSubmit={saveStory}><div className="account-card-heading"><div><span className="eyebrow">{editingId ? 'EDIT YOUR STORY' : 'START A NEW STORY'}</span><h3>{editingId ? 'Shape your story' : 'Write it in your own words'}</h3></div><button type="button" className="feature-icon-button" onClick={closeStoryForm} aria-label="Close story form"><X aria-hidden="true" /></button></div><div className="profile-form-grid"><label>Story title<input required minLength={8} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="A clear title for your experience" /></label><label>Topic<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="form-span">Short introduction<textarea required minLength={20} maxLength={280} rows={2} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="What will another builder learn?" /></label><label className="form-span">Story<textarea required minLength={30} maxLength={6000} rows={6} value={content} onChange={(event) => setContent(event.target.value)} placeholder="Share a lesson, a how-to, or a moment from the work..." /></label></div><div className="story-form-actions"><button type="button" className="quiet-action" onClick={closeStoryForm}>Cancel</button><button type="submit" className="button button-dark">{editingId ? 'Update draft' : 'Save draft'} <Send aria-hidden="true" /></button></div></form>}
    <label className="my-story-search"><Search aria-hidden="true" /><input aria-label="Search my stories" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your stories" /></label>
    <div className="my-story-filters" role="group" aria-label="Filter my stories">{filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
    {visibleStories.length ? <div className="my-story-list">{visibleStories.map((story) => <StoryCard key={story.id} story={story} onToggle={toggleStory} onEdit={editStory} onDelete={deleteStory} />)}</div> : <section className="account-card my-stories-empty"><BookOpen aria-hidden="true" /><h3>{stories.length ? 'No stories match those filters' : 'Your story space is ready'}</h3><p>{stories.length ? 'Try another search or choose a different status.' : 'Start with a draft about a decision, lesson, or milestone from your build.'}</p>{!stories.length && <button type="button" className="button button-lime" onClick={startNewStory}><Plus aria-hidden="true" /> Start a draft</button>}</section>}
    <div className="my-stories-note"><ShieldCheck aria-hidden="true" /><span>Preview account only. Drafts and status changes are held in page state and aren&apos;t saved to a signed-in account. <Link href="/blog">Browse community stories <ArrowRight aria-hidden="true" /></Link></span></div>
  </AccountLayout>
}
