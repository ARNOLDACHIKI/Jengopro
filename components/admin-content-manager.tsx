'use client'

import { useState, type FormEvent } from 'react'
import { BookOpen, FileText, Plus, Trash2 } from 'lucide-react'

type BlogPost = {
  id: number
  title: string
  category: string
  summary: string
  status: 'Published' | 'Draft'
}

const initialPosts: BlogPost[] = [
  { id: 1, title: 'A practical guide to planning your first home build', category: 'Planning', summary: 'A clear first-step checklist for turning a build idea into a grounded plan.', status: 'Published' },
  { id: 2, title: 'Understanding your bill of quantities', category: 'Costs & budgets', summary: 'What a BOQ includes and how to use it when comparing contractor quotes.', status: 'Published' },
  { id: 3, title: 'Choosing materials for the Kenyan climate', category: 'Materials', summary: 'A field guide to durable, locally available construction materials.', status: 'Draft' },
]

const initialGuidelines = [
  'Be respectful. Speak to other members as you would on a job site.',
  'Share practical, first-hand advice and explain when something is an opinion.',
  'Do not post private contact details, project addresses, or payment information.',
  'No spam, misleading offers, or unverified claims about a professional.',
]

export function AdminContentManager({ onNotice }: { onNotice: (message: string) => void }) {
  const [posts, setPosts] = useState(initialPosts)
  const [guidelines, setGuidelines] = useState(initialGuidelines)
  const [showPostForm, setShowPostForm] = useState(false)
  const [postTitle, setPostTitle] = useState('')
  const [postSummary, setPostSummary] = useState('')
  const [postCategory, setPostCategory] = useState('Planning')
  const [guidelineDraft, setGuidelineDraft] = useState('')

  function addPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = postTitle.trim()
    const summary = postSummary.trim()
    if (!title || !summary) return
    setPosts((current) => [{ id: Date.now(), title, category: postCategory, summary, status: 'Draft' }, ...current])
    setPostTitle('')
    setPostSummary('')
    setShowPostForm(false)
    onNotice('Draft blog post added in this preview.')
  }

  function addGuideline(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const guideline = guidelineDraft.trim()
    if (!guideline) return
    setGuidelines((current) => [...current, guideline])
    setGuidelineDraft('')
    onNotice('Community guideline added in this preview.')
  }

  return (
    <div className="admin-content-manager">
      <div className="content-manager-intro">
        <div>
          <span className="content-manager-kicker">PUBLISH & MODERATE</span>
          <h2>Community content</h2>
          <p>Manage the stories members read and the standards that keep the community welcoming.</p>
        </div>
        <span className="content-preview-note">Preview only · changes are not saved to your backend</span>
      </div>

      <section className="content-manager-card" aria-labelledby="blog-manager-title">
        <div className="content-manager-card-heading">
          <div className="content-manager-title-icon"><BookOpen aria-hidden="true" /></div>
          <div><h3 id="blog-manager-title">Blog posts</h3><p>Create, review, and remove editorial posts.</p></div>
          <button className="content-manager-add" type="button" onClick={() => setShowPostForm((open) => !open)} aria-expanded={showPostForm}>
            <Plus aria-hidden="true" /> {showPostForm ? 'Close form' : 'Add blog post'}
          </button>
        </div>

        {showPostForm && (
          <form className="content-post-form" onSubmit={addPost}>
            <label>Post title<input value={postTitle} onChange={(event) => setPostTitle(event.target.value)} required maxLength={120} placeholder="Give your post a clear title" /></label>
            <label>Category<select value={postCategory} onChange={(event) => setPostCategory(event.target.value)}><option>Planning</option><option>Costs & budgets</option><option>Materials</option><option>Project stories</option></select></label>
            <label className="content-post-summary">Short description<textarea value={postSummary} onChange={(event) => setPostSummary(event.target.value)} required maxLength={240} rows={3} placeholder="What will members learn from this post?" /></label>
            <div className="content-post-form-actions"><span>New posts start as drafts.</span><button type="submit">Save draft <FileText aria-hidden="true" /></button></div>
          </form>
        )}

        <div className="content-post-list">
          {posts.map((post) => (
            <article className="content-post-row" key={post.id}>
              <div className="content-post-mark"><FileText aria-hidden="true" /></div>
              <div className="content-post-copy"><div><span className="content-post-category">{post.category}</span><span className={`content-post-status ${post.status === 'Published' ? 'is-published' : ''}`}>{post.status}</span></div><h4>{post.title}</h4><p>{post.summary}</p></div>
              <button className="content-remove-button" type="button" aria-label={`Remove ${post.title}`} onClick={() => { setPosts((current) => current.filter((item) => item.id !== post.id)); onNotice('Blog post removed from this preview.') }}><Trash2 aria-hidden="true" /><span>Remove</span></button>
            </article>
          ))}
          {posts.length === 0 && <p className="content-empty-state">No blog posts yet. Add one to start your editorial library.</p>}
        </div>
      </section>

      <section className="content-manager-card guidelines-card" aria-labelledby="guidelines-manager-title">
        <div className="content-manager-card-heading">
          <div className="content-manager-title-icon guidelines-icon"><FileText aria-hidden="true" /></div>
          <div><h3 id="guidelines-manager-title">Community guidelines</h3><p>Keep the expectations visible and easy to understand.</p></div>
          <span className="guideline-count">{guidelines.length} active</span>
        </div>
        <form className="guideline-add-form" onSubmit={addGuideline}>
          <label className="sr-only" htmlFor="new-community-guideline">New community guideline</label>
          <input id="new-community-guideline" value={guidelineDraft} onChange={(event) => setGuidelineDraft(event.target.value)} maxLength={220} placeholder="Write a new community guideline" required />
          <button type="submit"><Plus aria-hidden="true" /> Add guideline</button>
        </form>
        <ol className="guideline-list">
          {guidelines.map((guideline, index) => (
            <li key={`${index}-${guideline}`}><span className="guideline-number">{String(index + 1).padStart(2, '0')}</span><p>{guideline}</p><button type="button" aria-label={`Remove guideline ${index + 1}`} onClick={() => { setGuidelines((current) => current.filter((_, itemIndex) => itemIndex !== index)); onNotice('Community guideline removed from this preview.') }}><Trash2 aria-hidden="true" /></button></li>
          ))}
          {guidelines.length === 0 && <li className="guideline-empty">No guidelines are listed. Add the standards your community should follow.</li>}
        </ol>
      </section>
    </div>
  )
}
