'use client'

import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Activity, ArrowRight, Bell, BriefcaseBusiness, CalendarDays, Check, ChevronRight, CircleHelp, FileText, HardHat, Home, LockKeyhole, MapPin, MessageCircle, Plus, Settings, ShieldCheck, SlidersHorizontal, UserRound, Users, X } from 'lucide-react'
import { BrandLogo } from '@/components/brand-logo'
import { AccountMenu, SiteFooter, SiteHeader } from '@/components/platform-pages'
import { useAuth } from '@/components/auth-provider'
import { ContractorDashboard } from '@/components/contractor-dashboard'
import { ClientInquiriesPanel } from '@/components/client-inquiries'

function getInitials(name: string) {
  return name.trim().split(/\s+/).filter(Boolean)[0]?.[0].toUpperCase() || 'G'
}

export function AccountLayout({ eyebrow, title, description = 'Keep your people, plans and progress in one place.', children, mobileApp = false }: { eyebrow: string; title: string; description?: string; children: ReactNode; mobileApp?: boolean }) {
  const pathname = usePathname()
  const { user: authenticatedUser } = useAuth()
  const firstName = authenticatedUser?.fullName.trim().split(/\s+/)[0] || 'Guest'
  const fullName = firstName
  const user = authenticatedUser ? { ...authenticatedUser, fullName: firstName } : null
  return <main className={mobileApp ? 'site-shell dashboard-site-shell' : 'site-shell'}><SiteHeader />{mobileApp && <header className="dashboard-mobile-topbar"><BrandLogo className="dashboard-mobile-brand" href="/dashboard" /><div className="dashboard-mobile-actions"><button type="button" className="dashboard-notifications" aria-label="Jump to recent activity" onClick={() => document.getElementById('dashboard-activity')?.scrollIntoView({ behavior: 'smooth' })}><Bell aria-hidden="true" /></button><AccountMenu/></div></header>}<section className={mobileApp ? 'account-page dashboard-account-page' : 'account-page'}>{mobileApp ? <section className="dashboard-reminder-banner" aria-labelledby="dashboard-reminder-title"><span className="dashboard-reminder-icon"><Bell aria-hidden="true" /></span><div className="dashboard-reminder-copy"><span className="dashboard-reminder-kicker">REMINDER · UP NEXT</span><h1 id="dashboard-reminder-title">Foundation inspection</h1><p><CalendarDays aria-hidden="true" /> Thursday, 3 December · 10:00 AM <span aria-hidden="true">·</span> Karen, Nairobi</p></div><Link className="dashboard-reminder-action" href="/dashboard#projects">View project <ArrowRight aria-hidden="true" /></Link></section> : <div className="account-page-heading"><div className="eyebrow"><span className="eyebrow-line" /> {eyebrow}</div><h1>{title}</h1><p>{description}</p></div>}<div className="account-layout">{!mobileApp && <nav className="account-sidebar" aria-label="Account navigation"><div className="account-sidebar-user"><span className="account-avatar">{getInitials(fullName)}</span><span><strong>{fullName}</strong><small>{user ? 'Signed in' : 'Not signed in'}</small></span></div><Link href="/dashboard" aria-current={pathname === '/dashboard' ? 'page' : undefined}><Activity aria-hidden="true" /> Overview <ChevronRight aria-hidden="true" /></Link><Link href="/profile" aria-current={pathname === '/profile' ? 'page' : undefined}><UserRound aria-hidden="true" /> My profile <ChevronRight aria-hidden="true" /></Link><Link href="/settings" aria-current={pathname === '/settings' ? 'page' : undefined}><Settings aria-hidden="true" /> Settings <ChevronRight aria-hidden="true" /></Link><div className="account-nav-divider"/><Link href="/stories" aria-current={pathname === '/stories' ? 'page' : undefined}><FileText aria-hidden="true" /> My stories <ChevronRight aria-hidden="true" /></Link><Link href="/events" aria-current={pathname === '/events' ? 'page' : undefined}><CalendarDays aria-hidden="true" /> Events <ChevronRight aria-hidden="true" /></Link><span className="preview-account-label">{user ? 'SIGNED-IN ACCOUNT' : 'NOT SIGNED IN · PREVIEW'}</span></nav>}<section className="account-main">{mobileApp && <div className="dashboard-mobile-greeting"><span>Good morning, {user?.fullName.trim() || 'there'}</span><small>Your home build at a glance</small></div>}{children}</section></div></section>{mobileApp && <nav className="dashboard-bottom-nav" aria-label="Mobile dashboard navigation"><Link href="/dashboard" aria-current={pathname === '/dashboard' ? 'page' : undefined}><Home aria-hidden="true"/><span>Home</span></Link><Link href="/dashboard#projects"><BriefcaseBusiness aria-hidden="true"/><span>Projects</span></Link><Link href="/community"><MessageCircle aria-hidden="true"/><span>Community</span></Link><Link href="/profile" aria-current={pathname === '/profile' ? 'page' : undefined}><UserRound aria-hidden="true"/><span>Profile</span></Link></nav>}<SiteFooter /></main>
}

function ClientDashboardPage() {
  const { user: authenticatedUser } = useAuth()
  const user = authenticatedUser ? { ...authenticatedUser, fullName: authenticatedUser.fullName.trim().split(/\s+/)[0] } : null
  const [checked, setChecked] = useState<string[]>(['drawings'])
  const [issueOpen, setIssueOpen] = useState(false)
  const [issueDescription, setIssueDescription] = useState('')
  const [reportedIssue, setReportedIssue] = useState('')
  const checklist = [{ id: 'drawings', label: 'Confirm the latest drawing set' }, { id: 'quotes', label: 'Compare the contractor quotes' }, { id: 'inspection', label: 'Schedule a site inspection' }]

  function reportSiteIssue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setReportedIssue(issueDescription.trim())
    setIssueDescription('')
    setIssueOpen(false)
  }

  return <AccountLayout eyebrow="YOUR PROJECT" title="Overview" description="Your project, updates, and next steps." mobileApp><div className="dashboard-welcome"><div><span>MONDAY, 30 NOVEMBER</span><h2>Good morning, {user?.fullName.trim() || 'there'}.</h2><p>Every good build moves forward one clear decision at a time.</p></div><Link className="button button-lime" href="/pros"><Plus size={16} /> Find a professional</Link></div><div className="dashboard-stats"><article><span className="stat-icon"><BriefcaseBusiness /></span><strong>1</strong><span>Active project</span></article><article><span className="stat-icon"><Users /></span><strong>3</strong><span>Quotes to review</span></article><article><span className="stat-icon"><FileText /></span><strong>2</strong><span>Saved documents</span></article><article><span className="stat-icon"><Activity /></span><strong>42%</strong><span>Project progress</span></article></div><div className="dashboard-columns"><section className="account-card project-summary" id="projects"><img className="dashboard-project-image" src="/jengopro-construction.png" alt="Construction team reviewing plans at a residential building site"/><div className="account-card-heading"><div><span className="eyebrow">CURRENT PROJECT</span><h3>Family home · Karen</h3></div><Link className="quiet-action" href="/dashboard#projects">View project <ArrowRight size={14}/></Link></div><div className="project-progress-label"><span>Overall progress</span><strong>42%</strong></div><div className="project-progress"><span /></div><div className="project-meta"><span><MapPin size={14}/> Karen, Nairobi</span><span><HardHat size={14}/> Residential build</span></div><div className="project-next-step"><span className="next-step-icon"><CalendarDays /></span><div><small>UP NEXT · THIS WEEK</small><strong>Foundation inspection</strong><span>Thursday, 3 December · 10:00 AM</span></div><ChevronRight size={17}/></div></section><section className="account-card checklist-card"><div className="account-card-heading"><div><span className="eyebrow">KEEP THINGS MOVING</span><h3>Your next steps</h3></div><SlidersHorizontal size={17}/></div><div className="checklist-items">{checklist.map((item) => <label key={item.id} className={checked.includes(item.id) ? 'checklist-item complete' : 'checklist-item'}><input type="checkbox" checked={checked.includes(item.id)} onChange={() => setChecked((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])}/><span className="custom-check"><Check size={13}/></span><span>{item.label}</span></label>)}</div><Link className="text-action" href="/settings">Manage reminders <ArrowRight size={14}/></Link></section></div><section className="mobile-issue-card"><button type="button" className="mobile-issue-trigger" onClick={() => setIssueOpen((open) => !open)}><span className="mobile-issue-icon"><CircleHelp aria-hidden="true"/></span><span><strong>Tell us what you see</strong><small>Crack in the living room wall</small></span><ArrowRight aria-hidden="true"/></button>{issueOpen && <form className="mobile-issue-form" onSubmit={reportSiteIssue}><label htmlFor="site-issue-description">Describe the issue</label><textarea id="site-issue-description" required maxLength={500} value={issueDescription} onChange={(event) => setIssueDescription(event.target.value)} placeholder="Tell us what needs attention…" rows={3}/><div><button type="button" className="quiet-action" onClick={() => setIssueOpen(false)}>Cancel</button><button className="button button-dark" type="submit">Add issue <ArrowRight aria-hidden="true"/></button></div></form>}{reportedIssue && <p className="mobile-issue-confirmation" role="status">Issue noted for this preview: {reportedIssue}. It won&apos;t be saved to an account.</p>}</section><button type="button" className="mobile-site-issue-link" onClick={() => setIssueOpen(true)}>New site issue <ArrowRight aria-hidden="true"/></button><section className="dashboard-bottom-grid" id="dashboard-activity"><div className="account-card"><div className="account-card-heading"><div><span className="eyebrow">RECENT ACTIVITY</span><h3>Good momentum</h3></div><Activity size={17}/></div><div className="activity-row"><span className="activity-dot"/><div><strong>New quote received</strong><p>Joseph Otieno sent a proposal for your family home.</p><small>Today · 9:24 AM</small></div></div><div className="activity-row"><span className="activity-dot muted"/><div><strong>Document added</strong><p>Updated structural drawings are ready to review.</p><small>Yesterday · 4:10 PM</small></div></div></div><div className="account-card account-shortcuts"><div className="account-card-heading"><div><span className="eyebrow">QUICK LINKS</span><h3>Your Jengopro</h3></div><CircleHelp size={17}/></div><Link href="/profile"><span><UserRound/> Update your profile</span><ArrowRight/></Link><Link href="/stories"><span><FileText/> Manage your stories</span><ArrowRight/></Link><Link href="/events"><span><CalendarDays/> Browse local events</span><ArrowRight/></Link></div></section><ClientInquiriesPanel/></AccountLayout>
}

export function DashboardPage() {
  const { user, isLoading } = useAuth()
  if (isLoading) return <main className="site-shell contractor-shell"><SiteHeader/><section className="contractor-loading" aria-live="polite">Opening your account workspace…</section><SiteFooter/></main>
  return user?.role === 'contractor' ? <ContractorDashboard /> : <ClientDashboardPage />
}

export function ProfilePage() {
  const { user, isLoading: authLoading, refresh } = useAuth()
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [role, setRole] = useState('Homeowner')
  const [area, setArea] = useState('')
  const [bio, setBio] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [saving, setSaving] = useState(false)
  const [noticeIsError, setNoticeIsError] = useState(false)

  useEffect(() => {
    if (authLoading) return
    let active = true
    if (!user) {
      setLoadingProfile(false)
      setNotice('Sign in to view and save your profile.')
      setNoticeIsError(true)
      return () => { active = false }
    }

    setLoadingProfile(true)
    fetch('/api/auth/profile', { cache: 'no-store' })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Could not load your profile.')
        return result as {
          user: { fullName: string }
          profile: { username: string; occupation: string; area: string; bio: string; photo: string | null }
        }
      })
      .then((result) => {
        if (!active) return
        setName(result.user.fullName)
        setUsername(result.profile.username)
        setRole(result.profile.occupation)
        setArea(result.profile.area)
        setBio(result.profile.bio)
        setPhoto(result.profile.photo)
        setNotice('')
        setNoticeIsError(false)
      })
      .catch((error: unknown) => {
        if (!active) return
        setNotice(error instanceof Error ? error.message : 'Could not load your profile.')
        setNoticeIsError(true)
      })
      .finally(() => {
        if (active) setLoadingProfile(false)
      })

    return () => { active = false }
  }, [authLoading, user])

  function changePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setNotice('Choose a JPG, PNG or WebP image smaller than 5 MB.')
      setNoticeIsError(true)
      event.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setNotice('Could not read that photo. Please choose another image.')
        setNoticeIsError(true)
        return
      }
      setPhoto(reader.result)
      setNotice('Photo preview ready. Save your profile to keep it.')
      setNoticeIsError(false)
    }
    reader.onerror = () => {
      setNotice('Could not read that photo. Please choose another image.')
      setNoticeIsError(true)
    }
    reader.readAsDataURL(file)
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setNotice('')
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: name, username, occupation: role, area, bio, photo }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not save your profile.')
      setName(result.user.fullName)
      setUsername(result.profile.username)
      setRole(result.profile.occupation)
      setArea(result.profile.area)
      setBio(result.profile.bio)
      setPhoto(result.profile.photo)
      await refresh()
      setNotice('Your profile has been saved.')
      setNoticeIsError(false)
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not save your profile. Please try again.')
      setNoticeIsError(true)
    } finally {
      setSaving(false)
    }
  }

  return <AccountLayout eyebrow="YOUR PUBLIC PRESENCE" title="My profile"><div className="account-card profile-card"><div className="account-card-heading"><div><span className="eyebrow">PROFILE DETAILS</span><h3>Tell the community about you</h3><p>Your profile helps builders understand who they are working with.</p></div><UserRound size={18}/></div><form className="profile-form" onSubmit={saveProfile}><div className="photo-control"><div className="profile-photo">{photo ? <img src={photo} alt="Your profile"/> : <span>{getInitials(name)}</span>}</div><div><strong>Profile picture</strong><p>JPG, PNG or WebP · up to 5 MB</p><label className="upload-photo">Choose a photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={changePhoto} disabled={loadingProfile || saving}/></label></div></div><div className="profile-form-grid"><label>Full name<input required maxLength={80} value={name} onChange={(event) => setName(event.target.value)} disabled={loadingProfile || saving}/></label><label>Username<input required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" value={username} onChange={(event) => setUsername(event.target.value)} aria-describedby="username-help" disabled={loadingProfile || saving}/><small id="username-help">Letters, numbers and underscores only. Usernames must be unique.</small></label><label>How do you build?<select value={role} onChange={(event) => setRole(event.target.value)} disabled={loadingProfile || saving}><option>Homeowner</option><option>Contractor</option><option>Architect</option><option>Engineer</option><option>Quantity surveyor</option><option>Supplier</option><option>Other</option></select></label><label>Area<input maxLength={100} value={area} onChange={(event) => setArea(event.target.value)} placeholder="e.g. Westlands, Nairobi" disabled={loadingProfile || saving}/></label><label className="form-span">A little about you<textarea rows={4} maxLength={300} value={bio} onChange={(event) => setBio(event.target.value)} placeholder="What are you building or working on?" disabled={loadingProfile || saving}/><small>{bio.length}/300 characters</small></label></div><div className="profile-save-row"><span>{loadingProfile ? 'Loading your saved profile…' : 'Your profile details are saved to your account.'}</span><button className="button button-dark" type="submit" disabled={loadingProfile || saving || !user}>{saving ? 'Saving…' : 'Save profile'} <Check size={15}/></button></div></form></div>{notice && <div className="inline-notice" role={noticeIsError ? 'alert' : 'status'}>{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss"><X size={14}/></button></div>}</AccountLayout>
}

export function SettingsPage() {
  const [recoveryEmail, setRecoveryEmail] = useState('')
  const [password, setPassword] = useState('')
  const [twoStep, setTwoStep] = useState(false)
  const [emailUpdates, setEmailUpdates] = useState(true)
  const [projectAlerts, setProjectAlerts] = useState(true)
  const [notice, setNotice] = useState('')
  function saveSettings(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setNotice('Settings are preview-only. No account changes or messages were sent.') }
  return <AccountLayout eyebrow="YOUR ACCOUNT, YOUR WAY" title="Settings"><form className="settings-stack" onSubmit={saveSettings}><section className="account-card settings-card"><div className="account-card-heading"><div><span className="eyebrow">SIGN-IN & RECOVERY</span><h3>Keep your account secure</h3><p>Manage the details you would use to recover access.</p></div><LockKeyhole size={18}/></div><label className="settings-field">Recovery email<input type="email" autoComplete="email" value={recoveryEmail} onChange={(event) => setRecoveryEmail(event.target.value)} placeholder="A backup email address"/><small>Used only if you lose access to your primary email. Not verified in this preview.</small></label><label className="settings-field">New password<input type="password" minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters"/><small>Password changes are not connected to an account yet.</small></label><label className="settings-switch"><span><strong>Two-step verification</strong><small>Add an extra layer of protection when signing in.</small></span><input type="checkbox" checked={twoStep} onChange={() => setTwoStep((current) => !current)}/><span className="switch-track" aria-hidden="true"/></label></section><section className="account-card settings-card"><div className="account-card-heading"><div><span className="eyebrow">NOTIFICATIONS</span><h3>Choose what reaches you</h3><p>Keep the updates that help your project move forward.</p></div><Bell size={18}/></div><label className="settings-switch"><span><strong>Project activity</strong><small>Quotes, milestones and updates on your project.</small></span><input type="checkbox" checked={projectAlerts} onChange={() => setProjectAlerts((current) => !current)}/><span className="switch-track" aria-hidden="true"/></label><label className="settings-switch"><span><strong>Community and events</strong><small>New stories, useful events and builder tips.</small></span><input type="checkbox" checked={emailUpdates} onChange={() => setEmailUpdates((current) => !current)}/><span className="switch-track" aria-hidden="true"/></label></section><section className="account-card settings-card"><div className="account-card-heading"><div><span className="eyebrow">PRIVACY</span><h3>Your community visibility</h3><p>Choose how your profile appears to other Jengopro members.</p></div><SlidersHorizontal size={18}/></div><div className="privacy-choice"><div><strong>Public profile</strong><small>Your name, username and bio can be seen alongside your stories.</small></div><span className="privacy-status">Visible in preview</span></div></section><div className="profile-save-row settings-save"><span>Settings only affect this open preview.</span><button className="button button-dark" type="submit">Save settings <Check size={15}/></button></div></form><div className="account-preview-note"><ShieldCheck size={15}/> Secure sign-in, email verification and password recovery are not connected in this prototype.</div>{notice && <div className="inline-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss"><X size={14}/></button></div>}</AccountLayout>
}
