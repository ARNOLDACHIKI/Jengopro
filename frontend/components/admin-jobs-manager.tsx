'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'

type Project = {
  id: string; title: string; projectType: string; location: string
  status: string; clientName: string; clientEmail: string
}
type Professional = {
  profileId: string; userId: string; name: string; email: string
  occupation: string; area: string; specialties: string[]; rateLabel: string
}
type Assignment = {
  id: string; projectTitle: string; professionalName: string
  professionalEmail: string; clientName: string; status: string
  agreedAmount: number | string | null; assignedAt: string
}
type Data = { error?: string; projects?: Project[]; professionals?: Professional[]; assignments?: Assignment[] }

export function AdminJobsManager() {
  const [projects, setProjects] = useState<Project[]>([])
  const [professionals, setProfessionals] = useState<Professional[]>([])
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [cancelReasons, setCancelReasons] = useState<Record<string, string>>({})
  const [cancellingId, setCancellingId] = useState('')
  const [milestoneDrafts, setMilestoneDrafts] = useState<
    { title: string; description: string; dueDate: string }[]
  >([])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/admin/jobs', { credentials: 'same-origin', cache: 'no-store' })
      const result = await response.json() as Data
      if (!response.ok) throw new Error(result.error || 'Unable to load jobs.')
      setProjects(result.projects || [])
      setProfessionals(result.professionals || [])
      setAssignments(result.assignments || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load jobs.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  async function createAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const payload = {
      projectId: String(form.get('projectId') || ''),
      professionalProfileId: String(form.get('professionalProfileId') || ''),
      agreedAmount: String(form.get('agreedAmount') || ''),
      scope: String(form.get('scope') || ''),
      milestones: milestoneDrafts
        .filter(milestone => milestone.title.trim().length >= 2)
        .map(milestone => ({
          title: milestone.title.trim(),
          description: milestone.description.trim(),
          dueDate: milestone.dueDate || null,
        })),
    }
    try {
      const response = await fetch('/api/admin/jobs', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json() as { error?: string }
      if (!response.ok) throw new Error(result.error || 'Unable to create assignment.')
      formElement.reset()
      setMilestoneDrafts([])
      setNotice('Assignment created and sent to the professional’s workspace.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create assignment.')
    } finally {
      setSaving(false)
    }
  }

  async function cancelAssignment(assignment: Assignment) {
    const reason = (cancelReasons[assignment.id] || '').trim()
    if (reason.length < 3 || reason.length > 1000) {
      setError('Enter a cancellation reason between 3 and 1000 characters.')
      return
    }
    if (!window.confirm(`Cancel the assignment for "${assignment.projectTitle}"? The project will become available for reassignment.`)) return

    setCancellingId(assignment.id)
    setError('')
    setNotice('')
    try {
      const response = await fetch(`/api/admin/jobs/${assignment.id}/cancel`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })
      const result = await response.json() as { error?: string; message?: string }
      if (!response.ok) throw new Error(result.error || 'Unable to cancel assignment.')
      setNotice(result.message || 'Assignment cancelled.')
      setCancelReasons(old => ({ ...old, [assignment.id]: '' }))
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel assignment.')
    } finally {
      setCancellingId('')
    }
  }

  return (
    <section className="admin-panel admin-jobs-manager">
      <div className="panel-heading">
        <div><h2>Jobs & assignments</h2><p>Create formal job assignments from client project records. Inquiries are not automatically awarded jobs.</p></div>
        <button type="button" onClick={() => void load()}>Refresh</button>
      </div>
      <div className="admin-inquiry-counts">
        <article><span>Projects</span><strong>{projects.length}</strong></article>
        <article><span>Eligible professionals</span><strong>{professionals.length}</strong></article>
        <article><span>Assignments</span><strong>{assignments.length}</strong></article>
      </div>

      <form className="admin-professional-form" onSubmit={createAssignment}>
        <h3>Assign a professional to a project</h3>
        <label><span>Client project *</span>
          <select name="projectId" required defaultValue="">
            <option value="" disabled>Select an unassigned project</option>
            {projects.filter(p => ['open', 'assigned'].includes(p.status)).map(p =>
              <option key={p.id} value={p.id}>{p.title} — {p.clientName} · {p.location}</option>)}
          </select>
        </label>
        <label><span>Verified professional account *</span>
          <select name="professionalProfileId" required defaultValue="">
            <option value="" disabled>Select an eligible professional</option>
            {professionals.map(p =>
              <option key={p.profileId} value={p.profileId}>{p.name} — {p.occupation} · {p.area} ({p.email})</option>)}
          </select>
        </label>
        <label><span>Agreed amount (KSh)</span><input name="agreedAmount" type="number" min="0" step="0.01" placeholder="Optional" /></label>
        <label className="admin-professional-form-wide"><span>Scope and assignment terms</span><textarea name="scope" rows={4} maxLength={5000} placeholder="Describe deliverables, responsibilities and agreed terms." /></label>

        <div className="admin-professional-form-wide admin-milestones-editor">
          <div className="panel-heading">
            <div><h4>Project milestones</h4><p>Optional stages that the professional can update as work progresses.</p></div>
            <button type="button" onClick={() => setMilestoneDrafts(old => [...old, { title: '', description: '', dueDate: '' }])}>Add milestone</button>
          </div>
          {milestoneDrafts.map((milestone, index) => (
            <div className="admin-milestone-row" key={index}>
              <label><span>Milestone {index + 1} title</span>
                <input value={milestone.title} maxLength={120} placeholder="e.g. Foundation works" onChange={event => setMilestoneDrafts(old => old.map((item, i) => i === index ? { ...item, title: event.target.value } : item))} />
              </label>
              <label><span>Description</span>
                <textarea rows={2} maxLength={2000} value={milestone.description} placeholder="What should be completed at this stage?" onChange={event => setMilestoneDrafts(old => old.map((item, i) => i === index ? { ...item, description: event.target.value } : item))} />
              </label>
              <label><span>Target due date</span>
                <input type="date" value={milestone.dueDate} onChange={event => setMilestoneDrafts(old => old.map((item, i) => i === index ? { ...item, dueDate: event.target.value } : item))} />
              </label>
              <button type="button" onClick={() => setMilestoneDrafts(old => old.filter((_, i) => i !== index))}>Remove</button>
            </div>
          ))}
        </div>

        <button className="button button-dark" type="submit" disabled={saving || !projects.some(p => ['open', 'assigned'].includes(p.status)) || professionals.length === 0}>{saving ? 'Creating…' : 'Create assignment'}</button>
      </form>

      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
      <div className="panel-heading"><div><h3>Assignment register</h3><p>Live records from the jobs database.</p></div></div>
      {loading ? <p>Loading job records…</p> : assignments.length === 0 ? <p>No assignments have been created yet.</p> :
        <div className="verification-table-wrap"><table className="verification-table">
          <thead><tr><th>PROJECT</th><th>CLIENT</th><th>PROFESSIONAL</th><th>AGREED AMOUNT</th><th>STATUS</th><th>ASSIGNED</th><th>ACTIONS</th></tr></thead>
          <tbody>{assignments.map(a => <tr key={a.id}>
            <td><strong>{a.projectTitle}</strong></td><td>{a.clientName}</td>
            <td>{a.professionalName}<br /><small>{a.professionalEmail}</small></td>
            <td>{a.agreedAmount == null ? '—' : `KSh ${Number(a.agreedAmount).toLocaleString('en-KE')}`}</td>
            <td><span className="review-status">{a.status.replaceAll('_', ' ')}</span></td>
            <td>{new Date(a.assignedAt).toLocaleDateString()}</td>
            <td>
              {['pending', 'accepted', 'in_progress', 'completion_submitted'].includes(a.status) ? (
                <div className="admin-assignment-cancel">
                  <input
                    aria-label={`Cancellation reason for ${a.projectTitle}`}
                    value={cancelReasons[a.id] || ''}
                    maxLength={1000}
                    placeholder="Reason for cancellation"
                    onChange={event => setCancelReasons(old => ({ ...old, [a.id]: event.target.value }))}
                  />
                  <button
                    type="button"
                    disabled={cancellingId === a.id || (cancelReasons[a.id] || '').trim().length < 3}
                    onClick={() => void cancelAssignment(a)}
                  >
                    {cancellingId === a.id ? 'Cancelling…' : 'Cancel assignment'}
                  </button>
                </div>
              ) : '—'}
            </td>
          </tr>)}</tbody>
        </table></div>}
      {!loading && professionals.length === 0 && <p>No eligible linked professional accounts are currently available. Public directory listings without claimed user accounts are intentionally excluded.</p>}
    </section>
  )
}
