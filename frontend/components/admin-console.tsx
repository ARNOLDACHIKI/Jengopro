'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Activity, ArrowRight, BookOpen, CalendarDays, Check, Eye, FileText, LockKeyhole, LogOut, Mail, MessageCircle, Plus, ShieldCheck, Trash2, Users, X } from 'lucide-react'
import { useAuth, type AuthUser } from '@/components/auth-provider'
import { CommunityModeration } from '@/components/community-moderation'

type AdminUser = AuthUser & { isVerified: boolean; isActive: boolean }
type AdminContent = {
  id: string
  type: 'blog' | 'event' | 'community'
  title: string
  summary: string
  body: string
  category: string
  metadata: Record<string, string>
  status: 'draft' | 'published' | 'hidden'
  updatedAt: string
}
type VerificationRequest = {
  id: string
  status: 'pending' | 'approved' | 'rejected'
  message: string
  adminNote: string
  createdAt: string
  contractorId: string
  contractorName: string
  contractorEmail: string
  documents: { id: string; name: string; mimeType: string; size: number }[]
}
type SupportRequest = {
  id: string
  name: string
  email: string
  category: 'account' | 'technical' | 'contractor' | 'billing' | 'feedback' | 'other'
  subject: string
  message: string
  status: 'new' | 'in_progress' | 'resolved' | 'closed'
  priority: 'normal' | 'high' | 'urgent'
  adminNote: string
  createdAt: string
  updatedAt: string
  resolvedAt: string | null
}
type AdminData = {
  counts: { members: number; contractors: number; verified_contractors: number; suspended_members: number }
  users: AdminUser[]
  content: AdminContent[]
  audit: { action: string; target_type: string; target_id: string; actor_name: string; created_at: string }[]
  verifications: VerificationRequest[]
  supportCounts: { total: number; new: number }
}

async function readJson(response: Response) {
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

export function AdminConsole() {
  const { user, isLoading, refresh, signOut } = useAuth()
  const router = useRouter()
  const [bootstrap, setBootstrap] = useState<{ available: boolean; enabled: boolean; adminEmail: string } | null>(null)
  const [data, setData] = useState<AdminData | null>(null)
  const [activeSection, setActiveSection] = useState<'Overview' | 'Support inbox' | 'Community moderation' | 'Verification requests' | 'Contractors' | 'Members' | 'Content'>('Overview')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [showContentForm, setShowContentForm] = useState(false)
  const [contentType, setContentType] = useState<'blog' | 'event' | 'community'>('blog')
  const [contentTitle, setContentTitle] = useState('')
  const [contentSummary, setContentSummary] = useState('')
  const [contentBody, setContentBody] = useState('')
  const [contentCategory, setContentCategory] = useState('')
  const [contentStatus, setContentStatus] = useState<'draft' | 'published'>('draft')
  const [eventDate, setEventDate] = useState('')
  const [eventLocation, setEventLocation] = useState('')
  const [eventHost, setEventHost] = useState('')
  const [verificationNotes, setVerificationNotes] = useState<Record<string, string>>({})
  const [supportRequests, setSupportRequests] = useState<SupportRequest[]>([])
  const [supportCounts, setSupportCounts] = useState({ total: 0, new: 0, in_progress: 0, resolved: 0 })
  const [supportFilter, setSupportFilter] = useState<'all' | SupportRequest['status']>('all')
  const [selectedSupportId, setSelectedSupportId] = useState('')
  const [supportStatus, setSupportStatus] = useState<SupportRequest['status']>('new')
  const [supportPriority, setSupportPriority] = useState<SupportRequest['priority']>('normal')
  const [supportAdminNote, setSupportAdminNote] = useState('')
  const [supportLoading, setSupportLoading] = useState(false)

  const loadAdminData = useCallback(async () => {
    try {
      setError('')
      setData(await readJson(await fetch('/api/admin', { cache: 'no-store' })))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load the admin console.')
    }
  }, [])

  const loadBootstrapStatus = useCallback(async () => {
    try {
      setError('')
      setBootstrap(await readJson(await fetch('/api/admin/bootstrap', { cache: 'no-store' })))
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not check administrator setup.')
    }
  }, [])

  const loadSupportQueue = useCallback(async () => {
    setSupportLoading(true)
    try {
      const result = await readJson(await fetch(`/api/admin/support?status=${supportFilter}`, { cache: 'no-store' }))
      setSupportRequests(result.requests)
      setSupportCounts(result.counts)
      setSelectedSupportId((current) => result.requests.some((request: SupportRequest) => request.id === current) ? current : result.requests[0]?.id || '')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load support feedback.')
    } finally {
      setSupportLoading(false)
    }
  }, [supportFilter])

  useEffect(() => {
    if (isLoading) return
    if (user?.role === 'admin') void loadAdminData()
    else void loadBootstrapStatus()
  }, [isLoading, user, loadAdminData, loadBootstrapStatus])

  useEffect(() => {
    if (user?.role === 'admin' && activeSection === 'Support inbox') void loadSupportQueue()
  }, [user, activeSection, loadSupportQueue])

  const selectedSupport = supportRequests.find((request) => request.id === selectedSupportId) ?? null
  useEffect(() => {
    if (!selectedSupport) return
    setSupportStatus(selectedSupport.status)
    setSupportPriority(selectedSupport.priority)
    setSupportAdminNote(selectedSupport.adminNote)
  }, [selectedSupport])

  async function runAdminAction(url: string, method: 'PATCH' | 'DELETE', body?: object) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await readJson(await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      }))
      setNotice('Admin changes saved.')
      await loadAdminData()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The admin action failed.')
    } finally {
      setBusy(false)
    }
  }

  async function createAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const formData = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Bootstrap-Token': String(formData.get('bootstrapToken') || ''),
        },
        body: JSON.stringify({
          fullName: formData.get('fullName'),
          password: formData.get('password'),
        }),
      })
      await readJson(response)
      await refresh()
      setNotice('Administrator account created. Remove the bootstrap token from the server environment and restart the backend.')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Administrator setup failed.')
    } finally {
      setBusy(false)
    }
  }

  async function createContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    const metadata = contentType === 'event' ? { date: eventDate, location: eventLocation, host: eventHost } : {}
    try {
      await readJson(await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: contentType,
          title: contentTitle,
          summary: contentSummary,
          body: contentBody,
          category: contentCategory,
          status: contentStatus,
          metadata,
        }),
      }))
      setContentTitle('')
      setContentSummary('')
      setContentBody('')
      setContentCategory('')
      setEventDate('')
      setEventLocation('')
      setEventHost('')
      setShowContentForm(false)
      setNotice('Content saved to the platform.')
      await loadAdminData()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Content could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  async function changeStatus(item: AdminContent) {
    const nextStatus = item.status === 'published' ? 'hidden' : 'published'
    await runAdminAction(`/api/admin/content/${item.id}`, 'PATCH', { status: nextStatus })
  }

  async function saveSupportRequest() {
    if (!selectedSupport) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await readJson(await fetch(`/api/admin/support/${selectedSupport.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: supportStatus, priority: supportPriority, adminNote: supportAdminNote }),
      }))
      setNotice('Support request updated.')
      await loadSupportQueue()
      await loadAdminData()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Support request could not be updated.')
    } finally {
      setBusy(false)
    }
  }

  async function leaveAdmin() {
    try {
      await signOut()
      router.push('/')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not sign out.')
    }
  }

  if (isLoading) return <main className="admin-console-loading" aria-live="polite">Checking administrator session…</main>

  if (user?.role !== 'admin') {
    return <main className="admin-setup-page">
      <section className="admin-setup-card">
        <ShieldCheck aria-hidden="true" />
        <p className="admin-console-eyebrow">JENGOPRO ADMINISTRATION</p>
        <h1>{bootstrap?.available ? 'Create the first admin account' : user ? 'Admin access required' : 'Administrator sign in'}</h1>
        <p>{bootstrap?.available
          ? `One-time setup creates ${bootstrap.adminEmail}. Set the bootstrap token in the backend environment first.`
          : user
            ? `You are signed in as ${user.email}, but this account does not have administrator access.`
            : 'Sign in with an administrator account to manage the platform.'}</p>
        {bootstrap?.available && <form className="admin-setup-form" onSubmit={createAdmin}>
          <label>Administrator name<input name="fullName" autoComplete="name" minLength={2} maxLength={80} required /></label>
          <label>One-time setup token<input name="bootstrapToken" type="password" autoComplete="off" minLength={32} required /></label>
          <label>New password<input name="password" type="password" autoComplete="new-password" minLength={16} maxLength={128} required /><small>Use a unique password with at least 16 characters.</small></label>
          <button className="button button-dark" disabled={busy}>{busy ? 'Creating…' : 'Create administrator account'} <ArrowRight /></button>
        </form>}
        {!bootstrap?.available && !user && <Link className="button button-dark" href="/login">Go to sign in <ArrowRight /></Link>}
        {user && <button className="button button-dark" onClick={() => void leaveAdmin()}>Sign out <LogOut /></button>}
        {!bootstrap?.enabled && !user && <p className="admin-setup-help">Admin setup is disabled. Configure a one-time `ADMIN_BOOTSTRAP_TOKEN` in the backend environment.</p>}
        {error && <p className="admin-console-error" role="alert">{error}</p>}
        {notice && <p className="admin-console-notice" role="status">{notice}</p>}
        <Link className="admin-back-link" href="/">Return to Jengopro</Link>
      </section>
    </main>
  }

  const contractors = data?.users.filter((member) => member.role === 'contractor') ?? []

  return <main className="admin-console">
    <aside className="admin-console-sidebar">
      <Link href="/" className="admin-console-brand">jengo<span>pro</span><small>ADMIN CONSOLE</small></Link>
      <p className="admin-console-eyebrow">PLATFORM MANAGEMENT</p>
      <nav aria-label="Admin sections">
        {([
          ['Overview', Activity],
          ['Support inbox', Mail],
          ['Community moderation', MessageCircle],
          ['Verification requests', ShieldCheck],
          ['Contractors', ShieldCheck],
          ['Members', Users],
          ['Content', BookOpen],
        ] as const).map(([label, Icon]) => <button type="button" key={label} className={activeSection === label ? 'active' : ''} onClick={() => setActiveSection(label)}><Icon aria-hidden="true" />{label}{label === 'Support inbox' && (data?.supportCounts.new ?? supportCounts.new) > 0 && <span className="admin-nav-count">{data?.supportCounts.new ?? supportCounts.new}</span>}</button>)}
      </nav>
      <div className="admin-console-current-user"><span>{user.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><div><strong>{user.fullName}</strong><small>Administrator</small></div></div>
      <button className="admin-console-logout" onClick={() => void leaveAdmin()}><LogOut aria-hidden="true" /> Sign out</button>
    </aside>
    <section className="admin-console-main">
      <header className="admin-console-topbar"><span>Jengopro <span>/</span> {activeSection}</span><button onClick={() => void loadAdminData()} aria-label="Refresh admin data"><Activity aria-hidden="true" /> Refresh</button></header>
      <div className="admin-console-content">
        <div className="admin-console-heading"><div><p className="admin-console-eyebrow">SECURE ADMIN CONSOLE</p><h1>{activeSection}</h1><p>Manage members, professional approvals, and published platform content.</p></div><span className="admin-live-badge"><i /> Live database</span></div>
        {error && <p className="admin-console-error" role="alert">{error}</p>}
        {notice && <p className="admin-console-notice" role="status">{notice}</p>}

        {activeSection === 'Overview' && <div className="admin-overview">
          <div className="admin-overview-cards">
            <article><Users /><span>Registered members</span><strong>{data?.counts.members ?? '—'}</strong></article>
            <article><ShieldCheck /><span>Contractors</span><strong>{data?.counts.contractors ?? '—'}</strong></article>
            <article><Check /><span>Verified contractors</span><strong>{data?.counts.verified_contractors ?? '—'}</strong></article>
            <article><LockKeyhole /><span>Suspended accounts</span><strong>{data?.counts.suspended_members ?? '—'}</strong></article>
          </div>
          <button type="button" className="admin-support-shortcut" onClick={() => setActiveSection('Support inbox')}><span><Mail/><strong>{data?.supportCounts.new ?? '—'} new support requests</strong><small>{data?.supportCounts.total ?? '—'} total feedback and issue reports</small></span><ArrowRight/></button>
          <section className="admin-console-panel"><div className="admin-console-panel-heading"><div><h2>Recent administrative actions</h2><p>Audited changes made by administrators.</p></div><Eye /></div>
            {data?.audit.length ? <ul className="admin-audit-list">{data.audit.map((entry, index) => <li key={`${entry.target_id}-${entry.created_at}-${index}`}><span><strong>{entry.action.replaceAll('.', ' ')}</strong><small>{entry.target_type} · {entry.target_id} · by {entry.actor_name}</small></span><time>{new Date(entry.created_at).toLocaleString()}</time></li>)}</ul> : <p className="admin-console-empty">No admin activity recorded yet.</p>}
          </section>
        </div>}

        {activeSection === 'Support inbox' && <section className="admin-console-panel admin-support-panel">
          <div className="admin-console-panel-heading"><div><h2>Support requests & feedback</h2><p>Read reports from users, including people who can’t sign in, and track follow-up.</p></div><Mail/></div>
          <div className="admin-support-summary"><span><strong>{supportCounts.new}</strong> new</span><span><strong>{supportCounts.in_progress}</strong> in progress</span><span><strong>{supportCounts.resolved}</strong> resolved</span><span><strong>{supportCounts.total}</strong> total</span></div>
          <div className="admin-support-filters" role="group" aria-label="Filter support requests">
            {(['all', 'new', 'in_progress', 'resolved', 'closed'] as const).map((filter) => <button key={filter} type="button" className={supportFilter === filter ? 'active' : ''} aria-pressed={supportFilter === filter} onClick={() => setSupportFilter(filter)}>{filter === 'all' ? 'All requests' : filter.replace('_', ' ')}</button>)}
            <button type="button" className="admin-support-refresh" onClick={() => void loadSupportQueue()} disabled={supportLoading}><Activity/> Refresh</button>
          </div>
          {supportLoading && !supportRequests.length ? <p className="admin-console-empty">Loading support requests…</p> : supportRequests.length ? <div className="admin-support-workspace">
            <div className="admin-support-list" aria-label="Support requests">
              {supportRequests.map((request) => <button type="button" key={request.id} className={selectedSupportId === request.id ? 'selected' : ''} onClick={() => setSelectedSupportId(request.id)}>
                <span className="admin-support-list-top"><strong>{request.subject}</strong><i className={`admin-support-priority ${request.priority}`}>{request.priority}</i></span>
                <span className="admin-support-list-meta">{request.name} · {request.category.replace('_', ' ')}</span>
                <span className="admin-support-list-bottom"><time>{new Date(request.createdAt).toLocaleString()}</time><i className={`admin-state ${request.status === 'resolved' || request.status === 'closed' ? 'approved' : ''}`}>{request.status.replace('_', ' ')}</i></span>
              </button>)}
            </div>
            {selectedSupport && <article className="admin-support-detail">
              <header><div><span className="admin-console-eyebrow">SUPPORT REQUEST · {selectedSupport.id.slice(0, 8).toUpperCase()}</span><h3>{selectedSupport.subject}</h3><p>Received {new Date(selectedSupport.createdAt).toLocaleString()}</p></div><span className={`admin-support-priority ${selectedSupport.priority}`}>{selectedSupport.priority} priority</span></header>
              <div className="admin-support-sender"><strong>{selectedSupport.name}</strong><a href={`mailto:${selectedSupport.email}`}><Mail/>{selectedSupport.email}</a></div>
              <div className="admin-support-tags"><span>{selectedSupport.category.replace('_', ' ')}</span><span>{selectedSupport.status.replace('_', ' ')}</span></div>
              <div className="admin-support-message">{selectedSupport.message}</div>
              <div className="admin-support-contact"><span>Reply directly to the user:</span><a href={`mailto:${selectedSupport.email}?subject=${encodeURIComponent(`Jengopro support: ${selectedSupport.subject}`)}`}><Mail/> Email user</a></div>
              <div className="admin-support-controls">
                <label>Status<select value={supportStatus} onChange={(event) => setSupportStatus(event.target.value as SupportRequest['status'])}><option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></label>
                <label>Priority<select value={supportPriority} onChange={(event) => setSupportPriority(event.target.value as SupportRequest['priority'])}><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
                <label className="admin-support-note">Internal admin notes<textarea value={supportAdminNote} onChange={(event) => setSupportAdminNote(event.target.value)} maxLength={2000} rows={4} placeholder="Track follow-up, steps taken, or resolution. This note is internal only."/></label>
                <button className="button button-dark" type="button" onClick={() => void saveSupportRequest()} disabled={busy}>{busy ? 'Saving…' : 'Save updates'} <Check/></button>
              </div>
            </article>}
          </div> : <p className="admin-console-empty">No support requests in this view. The inbox updates when someone submits the public support form.</p>}
        </section>}

        {activeSection === 'Community moderation' && <CommunityModeration/>}

        {activeSection === 'Verification requests' && <section className="admin-console-panel"><div className="admin-console-panel-heading"><div><h2>Submitted professional credentials</h2><p>Review contractor documents before approving a verified badge.</p></div><ShieldCheck /></div>
          {data?.verifications.length ? <div className="admin-verification-queue">{data.verifications.map((request) => <article className="admin-verification-card" key={request.id}>
            <header><div><h3>{request.contractorName}</h3><p>{request.contractorEmail} · Submitted {new Date(request.createdAt).toLocaleString()}</p></div><span className={`admin-state ${request.status === 'approved' ? 'approved' : request.status === 'rejected' ? 'suspended' : ''}`}>{request.status}</span></header>
            <p className="admin-verification-message">{request.message || 'No note from contractor.'}</p>
            <div className="admin-verification-documents">{request.documents.map((document) => <a key={document.id} href={`/api/admin/verifications/${request.id}/documents/${document.id}`} target="_blank" rel="noreferrer"><FileText/>{document.name}<span>{(document.size / (1024 * 1024)).toFixed(2)} MB</span></a>)}</div>
            {request.status === 'pending' && <><label className="admin-verification-note">Review note<textarea maxLength={1000} rows={2} value={verificationNotes[request.id] ?? ''} onChange={(event) => setVerificationNotes((current) => ({ ...current, [request.id]: event.target.value }))} placeholder="Optional feedback for the contractor"/></label><div className="admin-verification-actions"><button className="admin-row-action" disabled={busy} onClick={() => void runAdminAction(`/api/admin/verifications/${request.id}`, 'PATCH', { status: 'rejected', adminNote: verificationNotes[request.id] ?? '' })}>Request changes</button><button className="admin-row-action approve" disabled={busy} onClick={() => void runAdminAction(`/api/admin/verifications/${request.id}`, 'PATCH', { status: 'approved', adminNote: verificationNotes[request.id] ?? '' })}>Approve verification</button></div></>}
            {request.status !== 'pending' && request.adminNote && <p className="admin-verification-message"><strong>Admin note:</strong> {request.adminNote}</p>}
          </article>)}</div> : <p className="admin-console-empty">No verification requests have been submitted yet.</p>}
        </section>}

        {activeSection === 'Contractors' && <section className="admin-console-panel"><div className="admin-console-panel-heading"><div><h2>Contractor verification</h2><p>Approve or revoke contractor verification badges.</p></div><ShieldCheck /></div>
          <div className="admin-table-wrap"><table className="admin-console-table"><thead><tr><th>Contractor</th><th>Email</th><th>Joined</th><th>Verification</th><th>Action</th></tr></thead><tbody>
            {contractors.map((contractor) => <tr key={contractor.id}><td>{contractor.fullName}</td><td>{contractor.email}</td><td>{new Date(contractor.createdAt).toLocaleDateString()}</td><td><span className={contractor.isVerified ? 'admin-state approved' : 'admin-state'}>{contractor.isVerified ? 'Verified' : 'Not verified'}</span></td><td>{contractor.isVerified ? <button className="admin-row-action" disabled={busy} onClick={() => void runAdminAction(`/api/admin/contractors/${contractor.id}`, 'PATCH', { isVerified: false })}>Revoke</button> : <button className="admin-row-action" onClick={() => setActiveSection('Verification requests')}>Review request</button>}</td></tr>)}
            {!contractors.length && <tr><td colSpan={5}>No contractor accounts are registered.</td></tr>}
          </tbody></table></div>
        </section>}

        {activeSection === 'Members' && <section className="admin-console-panel"><div className="admin-console-panel-heading"><div><h2>Member accounts</h2><p>Suspend or restore member access. Administrator accounts are protected.</p></div><Users /></div>
          <div className="admin-table-wrap"><table className="admin-console-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead><tbody>
            {data?.users.map((member) => <tr key={member.id}><td>{member.fullName}</td><td>{member.email}</td><td>{member.role}</td><td><span className={member.isActive ? 'admin-state approved' : 'admin-state suspended'}>{member.isActive ? 'Active' : 'Suspended'}</span></td><td>{member.role === 'admin' ? <span>Protected</span> : <button className="admin-row-action" disabled={busy} onClick={() => void runAdminAction(`/api/admin/users/${member.id}`, 'PATCH', { isActive: !member.isActive })}>{member.isActive ? 'Suspend' : 'Restore'}</button>}</td></tr>)}
            {!data?.users.length && <tr><td colSpan={5}>No member accounts found.</td></tr>}
          </tbody></table></div>
        </section>}

        {activeSection === 'Content' && <section className="admin-console-panel">
          <div className="admin-console-panel-heading"><div><h2>Blogs, events & community</h2><p>Create platform content, publish it, hide it, or remove it.</p></div><button className="admin-create-content" onClick={() => setShowContentForm((open) => !open)}><Plus />{showContentForm ? 'Close' : 'New content'}</button></div>
          {showContentForm && <form className="admin-content-form" onSubmit={createContent}>
            <label>Content type<select value={contentType} onChange={(event) => setContentType(event.target.value as typeof contentType)}><option value="blog">Blog article</option><option value="event">Event</option><option value="community">Community post</option></select></label>
            <label>Title<input value={contentTitle} onChange={(event) => setContentTitle(event.target.value)} maxLength={160} required /></label>
            <label>Category<input value={contentCategory} onChange={(event) => setContentCategory(event.target.value)} maxLength={80} required /></label>
            <label className="admin-content-form-wide">Summary<textarea value={contentSummary} onChange={(event) => setContentSummary(event.target.value)} maxLength={500} rows={2} required /></label>
            <label className="admin-content-form-wide">Full text<textarea value={contentBody} onChange={(event) => setContentBody(event.target.value)} maxLength={20_000} rows={6} required /></label>
            {contentType === 'event' && <>
              <label>Event date<input type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} required /></label>
              <label>Location<input value={eventLocation} onChange={(event) => setEventLocation(event.target.value)} maxLength={160} required /></label>
              <label>Host<input value={eventHost} onChange={(event) => setEventHost(event.target.value)} maxLength={120} required /></label>
            </>}
            <label>Initial status<select value={contentStatus} onChange={(event) => setContentStatus(event.target.value as typeof contentStatus)}><option value="draft">Draft</option><option value="published">Publish now</option></select></label>
            <button className="button button-dark admin-content-form-wide" disabled={busy}>{busy ? 'Saving…' : 'Save content'} <ArrowRight /></button>
          </form>}
          <div className="admin-content-list">{data?.content.map((item) => <article key={item.id}>
            <span className="admin-content-type">{item.type === 'blog' ? <BookOpen /> : item.type === 'event' ? <CalendarDays /> : <FileText />}{item.type}</span>
            <div className="admin-content-item-copy"><strong>{item.title}</strong><small>{item.summary}</small></div>
            <span className={`admin-state ${item.status === 'published' ? 'approved' : ''}`}>{item.status}</span>
            <button className="admin-row-action" disabled={busy} onClick={() => void changeStatus(item)}>{item.status === 'published' ? 'Hide' : 'Publish'}</button>
            <button className="admin-delete-content" aria-label={`Delete ${item.title}`} disabled={busy} onClick={() => void runAdminAction(`/api/admin/content/${item.id}`, 'DELETE')}><Trash2 /></button>
          </article>)}{!data?.content.length && <p className="admin-console-empty">No admin-managed content yet.</p>}</div>
        </section>}
      </div>
    </section>
  </main>
}
