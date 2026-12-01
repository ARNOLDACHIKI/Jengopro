'use client'

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowDownLeft, ArrowLeft, ArrowRight, BadgeCheck, BriefcaseBusiness, Check, Clock3, FileText, HardHat, Inbox, MessageCircle, Paperclip, RefreshCw, Send, ShieldCheck, Upload, UserRound, X } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { AccountMenu, SiteFooter, SiteHeader } from '@/components/platform-pages'

type ContractorInquiry = {
  id: string
  subject: string
  projectType: string
  location: string
  status: 'open' | 'closed'
  counterpartName: string
  lastMessage: string
  lastMessageAt: string
  unreadCount: number
}

type VerificationDocument = { id: string; name: string; mimeType: string; size: number }
type Verification = {
  id: string
  status: 'pending' | 'approved' | 'rejected'
  message: string
  adminNote: string
  createdAt: string
  documents: VerificationDocument[]
} | null
type ContractorData = {
  user: { fullName: string; isVerified: boolean }
  profile: { occupation: string; area: string; bio: string; username: string; photo: string | null }
  verification: Verification
  inquiries: ContractorInquiry[]
}
type ThreadMessage = { id: string; body: string; createdAt: string; senderId: string; senderName: string }
type InquiryThread = { id: string; subject: string; projectType: string; location: string; status: string }
type ThreadData = { inquiry: InquiryThread; messages: ThreadMessage[] }

const formatDate = (date: string) => new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const formatTime = (date: string) => new Date(date).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

async function readJson(response: Response) {
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

function readDocument(file: File) {
  return new Promise<{ name: string; mimeType: string; data: string }>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') reject(new Error(`Could not read ${file.name}.`))
      else resolve({ name: file.name, mimeType: file.type, data: reader.result })
    }
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
    reader.readAsDataURL(file)
  })
}

export function ContractorDashboard() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [data, setData] = useState<ContractorData | null>(null)
  const [activeView, setActiveView] = useState<'overview' | 'inquiries' | 'verification'>('overview')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [thread, setThread] = useState<ThreadData | null>(null)
  const [reply, setReply] = useState('')
  const [verificationMessage, setVerificationMessage] = useState('')
  const [documents, setDocuments] = useState<File[]>([])

  const loadWorkspace = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await readJson(await fetch('/api/contractor', { cache: 'no-store' }))
      setData(result)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load your contractor workspace.')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadThread = useCallback(async (id: string) => {
    setError('')
    try {
      const result = await readJson(await fetch(`/api/inquiries/${id}`, { cache: 'no-store' }))
      setThread(result)
      setSelectedId(id)
      const overview = await readJson(await fetch('/api/contractor', { cache: 'no-store' }))
      setData(overview)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load this conversation.')
    }
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.replace('/login')
      return
    }
    if (user.role !== 'contractor') {
      router.replace(user.role === 'admin' ? '/admin' : '/dashboard')
      return
    }
    void loadWorkspace()
  }, [authLoading, user, router, loadWorkspace])

  function chooseDocuments(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files || [])
    if (selected.length + documents.length > 3) {
      setError('You can attach up to 3 documents to one verification request.')
      event.target.value = ''
      return
    }
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
    const invalid = selected.find((file) => !allowed.includes(file.type) || file.size === 0 || file.size > 5 * 1024 * 1024)
    if (invalid) {
      setError('Use non-empty PDF, JPG, PNG, or WebP documents up to 5 MB each.')
      event.target.value = ''
      return
    }
    setError('')
    setDocuments((current) => [...current, ...selected])
    event.target.value = ''
  }

  async function submitVerification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const encodedDocuments = await Promise.all(documents.map(readDocument))
      const result = await readJson(await fetch('/api/contractor/verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: verificationMessage, documents: encodedDocuments }),
      }))
      setData((current) => current ? { ...current, verification: result.verification } : current)
      setDocuments([])
      setVerificationMessage('')
      setNotice('Your verification request is with the Jengopro admin team.')
      await loadWorkspace()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not submit your verification request.')
    } finally {
      setBusy(false)
    }
  }

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!thread || !reply.trim()) return
    setBusy(true)
    setError('')
    try {
      await readJson(await fetch(`/api/inquiries/${thread.inquiry.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: reply }),
      }))
      setReply('')
      await loadThread(thread.inquiry.id)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not send your reply.')
    } finally {
      setBusy(false)
    }
  }

  if (authLoading || !user || user.role !== 'contractor') {
    return <main className="site-shell contractor-shell"><SiteHeader/><section className="contractor-loading" aria-live="polite">Opening your contractor workspace…</section><SiteFooter/></main>
  }

  const unreadTotal = data?.inquiries.reduce((total, inquiry) => total + inquiry.unreadCount, 0) ?? 0
  const pendingVerification = data?.verification?.status === 'pending'
  const currentInquiry = data?.inquiries.find((inquiry) => inquiry.id === selectedId)

  return <main className="site-shell contractor-shell">
    <SiteHeader/>
    <section className="contractor-workspace">
      <header className="contractor-topbar">
        <Link className="contractor-brand" href="/"><span>J</span>JENGOPRO <small>PRO WORKSPACE</small></Link>
        <div className="contractor-topbar-actions"><Link href="/pros">Public directory <ArrowRight/></Link><AccountMenu/></div>
      </header>
      <div className="contractor-shell-grid">
        <aside className="contractor-sidebar">
          <div className="contractor-user-card">
            <span className="contractor-avatar">{data?.profile.photo ? <img src={data.profile.photo} alt=""/> : user.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span>
            <span><strong>{user.fullName}</strong><small>{data?.profile.occupation || 'Construction professional'}</small></span>
          </div>
          <span className="contractor-nav-label">YOUR BUSINESS</span>
          <button type="button" className={activeView === 'overview' ? 'active' : ''} onClick={() => { setActiveView('overview'); setSelectedId(''); setThread(null) }}><BriefcaseBusiness/> Overview</button>
          <button type="button" className={activeView === 'inquiries' ? 'active' : ''} onClick={() => { setActiveView('inquiries'); setSelectedId(''); setThread(null) }}><Inbox/> Client inquiries {unreadTotal > 0 && <span className="contractor-unread-pill">{unreadTotal}</span>}</button>
          <button type="button" className={activeView === 'verification' ? 'active' : ''} onClick={() => setActiveView('verification')}><ShieldCheck/> Get verified</button>
          <div className="contractor-sidebar-foot"><span className={data?.user.isVerified ? 'contractor-verified-dot live' : 'contractor-verified-dot'}/><span><strong>{data?.user.isVerified ? 'Verified professional' : 'Not verified yet'}</strong><small>{data?.user.isVerified ? 'Visible in the client directory' : 'Submit documents for review'}</small></span></div>
        </aside>

        <section className="contractor-main">
          <div className="contractor-heading-row">
            <div><p className="contractor-kicker">{activeView === 'overview' ? 'YOUR BUSINESS AT A GLANCE' : activeView === 'inquiries' ? 'CLIENT RELATIONSHIPS' : 'TRUST BUILDS GOOD WORK'}</p><h1>{activeView === 'overview' ? `Good to see you, ${user.fullName.trim().split(/\s+/)[0]}.` : activeView === 'inquiries' ? 'Client inquiries' : 'Professional verification'}</h1><p>{activeView === 'overview' ? 'A workspace for the people doing the building.' : activeView === 'inquiries' ? 'Keep every project conversation clear and in one place.' : 'Share your credentials so clients know your work has been reviewed.'}</p></div>
            <button type="button" className="contractor-refresh" disabled={loading} onClick={() => void loadWorkspace()}><RefreshCw className={loading ? 'spinning' : ''}/> Refresh</button>
          </div>
          {(error || notice) && <div className={error ? 'contractor-alert error' : 'contractor-alert'} role={error ? 'alert' : 'status'}>{error || notice}<button type="button" onClick={() => { setError(''); setNotice('') }} aria-label="Dismiss"><X/></button></div>}

          {activeView === 'overview' && <div className="contractor-overview">
            <section className="contractor-welcome-card">
              <div><span className="contractor-welcome-tag"><HardHat/> BUILT FOR YOUR NEXT PROJECT</span><h2>Make good work<br/><em>easier to find.</em></h2><p>Respond to clients, show your credentials, and keep your professional presence current.</p><button className="contractor-primary" type="button" onClick={() => setActiveView('inquiries')}>Open client inbox <ArrowRight/></button></div>
              <div className="contractor-welcome-art"><div className="contractor-art-frame"><img src="/jengopro-construction.png" alt="Construction professionals discussing a project"/><span><ShieldCheck/> {data?.user.isVerified ? 'VERIFIED ON JENGOPRO' : 'YOUR NEXT CLIENT IS OUT THERE'}</span></div><i className="contractor-art-orbit one"/><i className="contractor-art-orbit two"/></div>
            </section>
            <div className="contractor-stats">
              <article><span><Inbox/></span><strong>{data?.inquiries.length ?? 0}</strong><small>Client inquiries</small></article>
              <article><span><MessageCircle/></span><strong>{unreadTotal}</strong><small>Unread messages</small></article>
              <article><span><BadgeCheck/></span><strong>{data?.user.isVerified ? 'Active' : pendingVerification ? 'Review' : 'Open'}</strong><small>Verification status</small></article>
            </div>
            <div className="contractor-content-grid">
              <section className="contractor-panel contractor-inbox-panel">
                <header><div><span className="contractor-kicker">LATEST CONVERSATIONS</span><h2>In your inbox</h2></div><button type="button" onClick={() => setActiveView('inquiries')}>View all <ArrowRight/></button></header>
                {loading ? <p className="contractor-empty">Loading your inquiries…</p> : data?.inquiries.length ? data.inquiries.slice(0, 4).map((inquiry) => <button type="button" className="contractor-inquiry-row" key={inquiry.id} onClick={() => { setActiveView('inquiries'); void loadThread(inquiry.id) }}><span className="contractor-inquiry-avatar">{inquiry.counterpartName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><span className="contractor-inquiry-copy"><strong>{inquiry.counterpartName}{inquiry.unreadCount > 0 && <i/>}</strong><small>{inquiry.lastMessage || inquiry.subject}</small></span><time>{inquiry.lastMessageAt ? formatDate(inquiry.lastMessageAt) : ''}</time></button>) : <div className="contractor-empty"><MessageCircle/><strong>Your next client conversation will show up here.</strong><span>Clients can contact you from your verified directory profile.</span></div>}
              </section>
              <section className="contractor-panel contractor-verification-panel">
                <header><div><span className="contractor-kicker">TRUSTED PROFESSIONALS</span><h2>Your verification</h2></div><ShieldCheck/></header>
                <span className={`contractor-status-chip ${data?.verification?.status || (data?.user.isVerified ? 'approved' : 'not-submitted')}`}>{data?.user.isVerified ? 'Verified' : data?.verification?.status === 'pending' ? 'Under review' : data?.verification?.status === 'rejected' ? 'Changes requested' : 'Not submitted'}</span>
                <p>{data?.user.isVerified ? 'Your verified badge is live. Clients can find and contact you in the professional directory.' : pendingVerification ? 'Your documents are with the admin team. You can check back here for the review outcome.' : 'Upload your professional credentials for an admin review and verified badge.'}</p>
                <button className="contractor-secondary" type="button" onClick={() => setActiveView('verification')}>{data?.verification?.status === 'rejected' ? 'Resubmit documents' : data?.verification ? 'View verification' : 'Start verification'} <ArrowRight/></button>
              </section>
            </div>
            <section className="contractor-profile-strip"><div className="contractor-profile-icon"><UserRound/></div><div><strong>{data?.profile.occupation || 'Complete your professional profile'}</strong><span>{data?.profile.area || 'Add your service area so clients know where you work.'}</span></div><Link href="/profile">Edit profile <ArrowRight/></Link></section>
          </div>}

          {activeView === 'inquiries' && <section className="contractor-inquiries-layout">
            <div className="contractor-panel contractor-inquiry-list">
              <header><div><span className="contractor-kicker">{data?.inquiries.length ?? 0} PROJECT CONVERSATIONS</span><h2>Your inbox</h2></div><span className="contractor-inbox-indicator"><i/> Private</span></header>
              {loading ? <p className="contractor-empty">Loading inquiries…</p> : data?.inquiries.length ? data.inquiries.map((inquiry) => <button type="button" key={inquiry.id} className={`contractor-inquiry-row ${selectedId === inquiry.id ? 'selected' : ''}`} onClick={() => void loadThread(inquiry.id)}><span className="contractor-inquiry-avatar">{inquiry.counterpartName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><span className="contractor-inquiry-copy"><strong>{inquiry.counterpartName}{inquiry.unreadCount > 0 && <i/>}</strong><small>{inquiry.subject}</small><small>{inquiry.lastMessage || 'New inquiry'}</small></span><time>{inquiry.lastMessageAt ? formatDate(inquiry.lastMessageAt) : ''}</time></button>) : <div className="contractor-empty"><Inbox/><strong>No inquiries yet</strong><span>Once a client contacts you through the verified directory, the conversation will appear here.</span></div>}
            </div>
            <div className="contractor-panel contractor-conversation">
              {thread ? <>
                <header><button type="button" className="contractor-back-button" onClick={() => { setSelectedId(''); setThread(null) }} aria-label="Back to inbox"><ArrowLeft/></button><div><span className="contractor-kicker">{thread.inquiry.projectType || 'PROJECT INQUIRY'}{thread.inquiry.location ? ` · ${thread.inquiry.location}` : ''}</span><h2>{currentInquiry?.counterpartName || 'Client conversation'}</h2><p>{thread.inquiry.subject}</p></div><span className="contractor-inbox-indicator"><i/> {thread.inquiry.status}</span></header>
                <div className="contractor-message-list">{thread.messages.map((message) => <article key={message.id} className={message.senderId === user.id ? 'contractor-message mine' : 'contractor-message'}><div><strong>{message.senderName}</strong><time>{formatDate(message.createdAt)} · {formatTime(message.createdAt)}</time></div><p>{message.body}</p></article>)}</div>
                {thread.inquiry.status === 'open' ? <form className="contractor-reply-form" onSubmit={sendReply}><textarea value={reply} maxLength={2000} onChange={(event) => setReply(event.target.value)} placeholder="Write a helpful reply…" rows={3} required/><div><small>{reply.length}/2000</small><button className="contractor-primary" type="submit" disabled={busy || !reply.trim()}>{busy ? 'Sending…' : 'Send reply'} <Send/></button></div></form> : <p className="contractor-empty">This inquiry has been closed.</p>}
              </> : <div className="contractor-empty contractor-conversation-empty"><ArrowDownLeft/><strong>Choose a conversation</strong><span>Open a client inquiry to see project details and reply.</span></div>}
            </div>
          </section>}

          {activeView === 'verification' && <div className="contractor-verification-content">
            <section className="contractor-panel contractor-verification-intro"><span className="contractor-verification-icon"><ShieldCheck/></span><div><span className="contractor-kicker">JENGOPRO TRUST REVIEW</span><h2>Help clients hire with confidence.</h2><p>Submit your professional credentials. The admin team reviews each request before the verified badge appears on your public listing.</p></div><span className={`contractor-status-chip ${data?.verification?.status || (data?.user.isVerified ? 'approved' : 'not-submitted')}`}>{data?.user.isVerified ? 'Verified' : data?.verification?.status === 'pending' ? 'Under review' : data?.verification?.status === 'rejected' ? 'Changes requested' : 'Not submitted'}</span></section>
            {data?.verification && <section className="contractor-panel contractor-review-card"><header><div><span className="contractor-kicker">MOST RECENT REQUEST · {formatDate(data.verification.createdAt)}</span><h2>{data.verification.status === 'pending' ? 'Review in progress' : data.verification.status === 'approved' ? 'Credentials approved' : 'Additional information requested'}</h2></div><Clock3/></header><p>{data.verification.message || 'No note was included with this request.'}</p>{data.verification.adminNote && <div className="contractor-admin-note"><strong>Admin review note</strong><span>{data.verification.adminNote}</span></div>}<div className="contractor-document-chips">{data.verification.documents.map((document) => <span key={document.id}><FileText/> {document.name}</span>)}</div></section>}
            {!data?.user.isVerified && !pendingVerification && <form className="contractor-panel contractor-verification-form" onSubmit={submitVerification}>
              <header><div><span className="contractor-kicker">{data?.verification?.status === 'rejected' ? 'NEW SUBMISSION' : 'YOUR CREDENTIALS'}</span><h2>{data?.verification?.status === 'rejected' ? 'Update your documents' : 'Send documents for review'}</h2></div><Upload/></header>
              <p>Attach up to three clear files: professional licence, registration certificate, business permit, or project references. PDF, JPG, PNG, and WebP files up to 5 MB each.</p>
              <label className="contractor-upload-zone"><Paperclip/><strong>Add credentials</strong><span>Choose up to 3 files · PDF or image</span><input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" multiple onChange={chooseDocuments}/></label>
              {documents.length > 0 && <ul className="contractor-file-list">{documents.map((file, index) => <li key={`${file.name}-${index}`}><FileText/><span><strong>{file.name}</strong><small>{(file.size / (1024 * 1024)).toFixed(2)} MB</small></span><button type="button" onClick={() => setDocuments((current) => current.filter((_, fileIndex) => fileIndex !== index))} aria-label={`Remove ${file.name}`}><X/></button></li>)}</ul>}
              <label className="contractor-note-field">Message for the reviewer <textarea value={verificationMessage} onChange={(event) => setVerificationMessage(event.target.value)} maxLength={1000} rows={4} placeholder="Tell us what credentials you are sharing or add helpful context."/></label>
              <div className="contractor-form-footer"><span>{documents.length}/3 documents selected</span><button className="contractor-primary" type="submit" disabled={busy || documents.length === 0}>{busy ? 'Submitting…' : 'Submit for review'} <ArrowRight/></button></div>
            </form>}
            {data?.user.isVerified && <div className="contractor-verified-banner"><Check/><span><strong>You are verified.</strong><small>Your profile is available to clients in the professional directory.</small></span></div>}
          </div>}
        </section>
      </div>
    </section>
    <nav className="contractor-mobile-nav" aria-label="Contractor workspace"><button type="button" className={activeView === 'overview' ? 'active' : ''} onClick={() => setActiveView('overview')}><BriefcaseBusiness/><span>Overview</span></button><button type="button" className={activeView === 'inquiries' ? 'active' : ''} onClick={() => setActiveView('inquiries')}><Inbox/><span>Inbox</span>{unreadTotal > 0 && <i/>}</button><button type="button" className={activeView === 'verification' ? 'active' : ''} onClick={() => setActiveView('verification')}><ShieldCheck/><span>Verify</span></button></nav>
    <SiteFooter/>
  </main>
}
