'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'

type Project = {
  id: string
  title: string
  description: string
  projectType: string
  location: string
  budgetMin: string | number | null
  budgetMax: string | number | null
  targetStartDate: string | null
  status: string
  assignmentId?: string | null
  assignmentStatus?: string | null
  professionalName?: string | null
  progress?: number
}

type ApiResult = { error?: string; projects?: Project[] }

const money = (value: string | number | null | undefined) =>
  value == null || value === '' ? 'Not specified' :
    `KSh ${Number(value).toLocaleString('en-KE')}`

export function ClientProjectsWorkspace() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/projects', { credentials: 'same-origin', cache: 'no-store' })
      const result = await response.json() as ApiResult
      if (!response.ok) throw new Error(result.error || 'Unable to load projects.')
      setProjects(result.projects || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form.entries())
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json() as { error?: string }
      if (!response.ok) throw new Error(result.error || 'Unable to create project.')
      event.currentTarget.reset()
      setNotice('Your project has been saved.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create project.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="project-workspace">
      <div className="dashboard-actions">
        <Link className="button button-lime" href="/pros">Find a professional</Link>
        <button type="button" className="quiet-action" onClick={() => void load()}>Refresh projects</button>
      </div>

      <section className="account-card">
        <div className="account-card-heading">
          <div><span className="eyebrow">NEW PROJECT</span><h3>Tell us what you are planning</h3>
            <p>Create a project record. An inquiry is not an awarded job; assignments are managed separately by JengoPro administrators.</p>
          </div>
        </div>
        <form className="admin-professional-form" onSubmit={createProject}>
          <label><span>Project title *</span><input name="title" required minLength={3} maxLength={120} placeholder="e.g. Three-bedroom family home" /></label>
          <label><span>Project type *</span><input name="projectType" required minLength={2} maxLength={80} placeholder="Residential construction" /></label>
          <label><span>Location *</span><input name="location" required minLength={2} maxLength={160} placeholder="Town / estate / county" /></label>
          <label><span>Minimum budget (KSh)</span><input name="budgetMin" type="number" min="0" step="0.01" placeholder="Optional" /></label>
          <label><span>Maximum budget (KSh)</span><input name="budgetMax" type="number" min="0" step="0.01" placeholder="Optional" /></label>
          <label><span>Target start date</span><input name="targetStartDate" type="date" /></label>
          <label className="admin-professional-form-wide"><span>Project description</span><textarea name="description" rows={4} maxLength={5000} placeholder="Describe the work, requirements and any important details." /></label>
          <button className="button button-dark" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create project'}</button>
        </form>
        {notice && <p role="status">{notice}</p>}
        {error && <p role="alert">{error}</p>}
      </section>

      <section className="account-card" id="projects">
        <div className="account-card-heading"><div><span className="eyebrow">YOUR RECORDS</span><h3>Your projects</h3></div><span>{projects.length} total</span></div>
        {loading ? <p role="status">Loading your projects…</p> :
          projects.length === 0 ? <p>You have not created a project yet. Use the form above to add your first project.</p> :
          <div className="checklist-items">
            {projects.map(project => (
              <article className="activity-row" key={project.id}>
                <span className="activity-dot" />
                <div>
                  <strong>{project.title}</strong>
                  <p>{project.projectType} · {project.location}</p>
                  <small>Status: {project.status.replaceAll('_', ' ')} · Budget: {money(project.budgetMin)} – {money(project.budgetMax)}</small>
                  {project.assignmentId && <>
                    <p>Assigned professional: {project.professionalName || 'Assigned professional'}</p>
                    <small>Assignment: {project.assignmentStatus?.replaceAll('_', ' ')} · Progress: {project.progress || 0}%</small>
                  </>}
                  {project.description && <p>{project.description}</p>}
                </div>
              </article>
            ))}
          </div>}
      </section>
      <ClientAssignmentsWorkspace />
    </div>
  )
}

type Assignment = {
  id: string
  projectTitle: string
  projectType: string
  location: string
  clientName: string
  professionalName: string
  status: string
  scope: string
  agreedAmount: string | number | null
  progress: number
  milestones: {
    id: string
    title: string
    description: string
    sequenceNumber: number
    status: string
    dueDate: string | null
    completedAt?: string | null
  }[]
  updates: { id: string; message: string; progressPercent: number | null; createdAt: string; authorName: string }[]
}

export function ClientAssignmentsWorkspace() {
  const [items, setItems] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/assignments', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
      const result = await response.json() as {
        error?: string
        assignments?: Assignment[]
      }
      if (!response.ok) throw new Error(result.error || 'Unable to load assignments.')
      setItems(result.assignments || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load assignments.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  async function confirmCompletion(item: Assignment) {
    setBusy(item.id)
    setError('')
    try {
      const response = await fetch(`/api/assignments/${item.id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'confirm_completion' }),
      })
      const result = await response.json() as { error?: string }
      if (!response.ok) throw new Error(result.error || 'Unable to confirm completion.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to confirm completion.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="account-card">
      <div className="account-card-heading">
        <div>
          <span className="eyebrow">FORMAL JOBS</span>
          <h3>Assignments and completion</h3>
          <p>Review work updates and confirm completion when your professional submits the finished work.</p>
        </div>
        <button type="button" className="quiet-action" onClick={() => void load()}>Refresh</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {loading ? <p role="status">Loading assignments…</p> :
        items.length === 0 ? <p>No formal assignments have been created for your projects yet.</p> :
        <div className="checklist-items">
          {items.map(item => (
            <article className="activity-row" key={item.id}>
              <span className="activity-dot" />
              <div>
                <strong>{item.projectTitle}</strong>
                <p>{item.projectType} · {item.location}</p>
                <small>
                  Professional: {item.professionalName || 'Assigned professional'} ·
                  Status: {item.status.replaceAll('_', ' ')} · Progress: {item.progress}%
                </small>
                {item.scope && <p>Agreed scope: {item.scope}</p>}
                {item.agreedAmount != null &&
                  <p>Agreed amount: KSh {Number(item.agreedAmount).toLocaleString('en-KE')}</p>}
                {item.milestones?.length > 0 && (
                  <div>
                    <strong>Milestones</strong>
                    {item.milestones.map(milestone => (
                      <p key={milestone.id}>
                        {milestone.title} — {milestone.status.replaceAll('_', ' ')}
                        {milestone.dueDate ? ` · Due ${new Date(milestone.dueDate).toLocaleDateString()}` : ''}
                      </p>
                    ))}
                  </div>
                )}
                {item.status === 'completion_submitted' && (
                  <div>
                    <p>The professional has submitted this work for your review.</p>
                    <button
                      type="button"
                      className="button button-dark"
                      disabled={busy === item.id}
                      onClick={() => void confirmCompletion(item)}
                    >
                      {busy === item.id ? 'Confirming…' : 'Confirm project completion'}
                    </button>
                  </div>
                )}
                {item.status === 'completed' && <p>Project completion confirmed.</p>}
                {item.updates?.slice(0, 5).map(update => (
                  <p key={update.id}>
                    <small>{update.authorName} · {new Date(update.createdAt).toLocaleString()}</small>
                    <br />{update.message}
                  </p>
                ))}
              </div>
            </article>
          ))}
        </div>}
    </section>
  )
}

export function ProfessionalAssignmentsWorkspace() {
  const [items, setItems] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [messages, setMessages] = useState<Record<string, string>>({})
  const [progress, setProgress] = useState<Record<string, number>>({})

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/assignments', { credentials: 'same-origin', cache: 'no-store' })
      const result = await response.json() as { error?: string; assignments?: Assignment[] }
      if (!response.ok) throw new Error(result.error || 'Unable to load assignments.')
      setItems(result.assignments || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load assignments.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  async function act(
    item: Assignment,
    action: string,
    milestoneId?: string,
    milestoneStatus?: string,
  ) {
    setBusy(item.id)
    setError('')
    const body: Record<string, string | number> = { action }
    if (action === 'reject') body.reason = reasons[item.id] || ''
    if (action === 'progress') {
      body.progressPercent = progress[item.id] ?? item.progress
      body.message = messages[item.id] || ''
    }
    if (action === 'milestone') {
      body.milestoneId = milestoneId || ''
      body.status = milestoneStatus || ''
    }
    if (action === 'submit_completion') body.message = messages[item.id] || 'Work submitted for client review.'
    try {
      const response = await fetch(`/api/assignments/${item.id}`, {
        method: 'PATCH', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      const result = await response.json() as { error?: string }
      if (!response.ok) throw new Error(result.error || 'Unable to update assignment.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update assignment.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="account-card">
      <div className="account-card-heading"><div><span className="eyebrow">FORMAL JOBS</span><h3>Jobs & assignments</h3><p>These are formal assignments—not client inquiries.</p></div><button type="button" className="quiet-action" onClick={() => void load()}>Refresh</button></div>
      {error && <p role="alert">{error}</p>}
      {loading ? <p role="status">Loading assignments…</p> : items.length === 0 ? <p>No formal job assignments have been sent to your account yet.</p> :
        <div className="checklist-items">
          {items.map(item => (
            <article className="activity-row" key={item.id}>
              <span className="activity-dot" />
              <div className="professional-assignment-item">
                <strong>{item.projectTitle}</strong>
                <p>{item.projectType} · {item.location} · Client: {item.clientName}</p>
                <small>Status: {item.status.replaceAll('_', ' ')} · Progress: {item.progress}%</small>
                {item.scope && <p>Scope: {item.scope}</p>}
                {item.agreedAmount != null && <p>Agreed amount: KSh {Number(item.agreedAmount).toLocaleString('en-KE')}</p>}
                {item.milestones?.length > 0 && (
                  <div className="professional-assignment-milestones">
                    <strong>Project milestones</strong>
                    {item.milestones.map(m => (
                      <div className="professional-assignment-milestone" key={m.id}>
                        <p><strong>{m.sequenceNumber}. {m.title}</strong> — {m.status.replaceAll('_', ' ')}</p>
                        {m.description && <p>{m.description}</p>}
                        {m.dueDate && <small>Target date: {new Date(m.dueDate).toLocaleDateString()}</small>}
                        {item.status === 'in_progress' && m.status === 'pending' && (
                          <button type="button" disabled={busy === item.id} onClick={() => void act(item, 'milestone', m.id, 'in_progress')}>Start milestone</button>
                        )}
                        {item.status === 'in_progress' && m.status === 'in_progress' && (
                          <button type="button" disabled={busy === item.id} onClick={() => void act(item, 'milestone', m.id, 'completed')}>Mark milestone complete</button>
                        )}
                        {m.status === 'completed' && <small>Milestone completed.</small>}
                      </div>
                    ))}
                  </div>
                )}
                {item.status === 'pending' && <>
                  <button type="button" disabled={busy === item.id} onClick={() => void act(item, 'accept')}>Accept assignment</button>
                  <textarea aria-label="Reason for rejection" placeholder="Explain why you are declining…" value={reasons[item.id] || ''} onChange={e => setReasons(old => ({ ...old, [item.id]: e.target.value }))} />
                  <button type="button" disabled={busy === item.id || (reasons[item.id] || '').trim().length < 3} onClick={() => void act(item, 'reject')}>Reject assignment</button>
                </>}
                {item.status === 'accepted' && <button type="button" disabled={busy === item.id} onClick={() => void act(item, 'start')}>Start work</button>}
                {item.status === 'in_progress' && <>
                  <label>Progress: {progress[item.id] ?? item.progress}%<input type="range" min="0" max="99" value={progress[item.id] ?? item.progress} onChange={e => setProgress(old => ({ ...old, [item.id]: Number(e.target.value) }))} /></label>
                  <textarea aria-label="Progress update" placeholder="Describe the work completed…" value={messages[item.id] || ''} onChange={e => setMessages(old => ({ ...old, [item.id]: e.target.value }))} />
                  <button type="button" disabled={busy === item.id || !(messages[item.id] || '').trim()} onClick={() => void act(item, 'progress')}>Post progress update</button>
                  <button type="button" disabled={busy === item.id} onClick={() => void act(item, 'submit_completion')}>Submit for client completion review</button>
                </>}
                {item.status === 'completion_submitted' && <p>Completion submitted. Awaiting the client’s confirmation.</p>}
                {item.updates?.slice(0, 5).map(update => <p key={update.id}><small>{update.authorName} · {new Date(update.createdAt).toLocaleString()}</small><br />{update.message}</p>)}
              </div>
            </article>
          ))}
        </div>}
    </section>
  )
}
