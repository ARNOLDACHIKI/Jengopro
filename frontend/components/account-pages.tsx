'use client'


import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Activity, ArrowRight, Bell, BriefcaseBusiness, CalendarDays, Check, ChevronRight, CircleHelp, FileText, HardHat, Home, LockKeyhole, MapPin, MessageCircle, Plus, Settings, ShieldCheck, SlidersHorizontal, UserRound, Users, X } from 'lucide-react'
import { AccountMenu, SiteFooter, SiteHeader } from '@/components/platform-pages'
import { ClientProjectsWorkspace } from '@/components/project-workspace'
import { getProfile, updateProfile, getAccountSettings, updateAccountSettings, changePassword, type AccountSettings } from '@/lib/auth'

export function AccountLayout({ eyebrow, title, description = 'Keep your people, plans and progress in one place.', children, mobileApp = false }: { eyebrow: string; title: string; description?: string; children: ReactNode; mobileApp?: boolean }) {
  const pathname = usePathname()
  const [accountName, setAccountName] = useState('')
const [accountOccupation, setAccountOccupation] = useState('')
const [accountArea, setAccountArea] = useState('')

useEffect(() => {
  let active = true

  const loadAccount = async () => {
    try {
      const response = await getProfile()

      if (!active) return

      setAccountName(response.user.fullName)
      setAccountOccupation(response.profile.occupation || '')
      setAccountArea(response.profile.area || '')
    } catch {
      if (!active) return
      setAccountName('')
    }
  }

  loadAccount()

  const handleProfileUpdate = () => {
    loadAccount()
  }

  window.addEventListener('jengopro-profile-updated', handleProfileUpdate)

  return () => {
    active = false
    window.removeEventListener('jengopro-profile-updated', handleProfileUpdate)
  }
}, [])

const accountInitials = accountName
  .trim()
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0]?.toUpperCase())
  .join('') || 'U'
  return <main className={mobileApp ? 'site-shell dashboard-site-shell' : 'site-shell'}><SiteHeader />{mobileApp && <header className="dashboard-mobile-topbar"><Link className="dashboard-mobile-brand" href="/dashboard" aria-label="Jengopro dashboard"><span className="dashboard-mobile-mark"><Activity aria-hidden="true" /></span><strong>jengo<span>pro</span></strong></Link><div className="dashboard-mobile-actions"><button type="button" className="dashboard-notifications" aria-label="Jump to recent activity" onClick={() => document.getElementById('dashboard-activity')?.scrollIntoView({ behavior: 'smooth' })}><Bell aria-hidden="true" /></button><AccountMenu/></div></header>}<section className={mobileApp ? 'account-page dashboard-account-page' : 'account-page'}><div className="account-page-heading"><div className="eyebrow"><span className="eyebrow-line" /> {eyebrow}</div><h1>{title}</h1><p>{description}</p></div><div className="account-layout"><nav className="account-sidebar" aria-label="Account navigation"><div className="account-sidebar-user">
  <span className="account-avatar">{accountInitials}</span>
  <span>
    <strong>{accountName || 'Your account'}</strong>
    <small>
      {[accountOccupation, accountArea].filter(Boolean).join(' · ') || 'JengoPro member'}
    </small>
  </span>
</div><Link href="/profile" aria-current={pathname === '/profile' ? 'page' : undefined}><UserRound aria-hidden="true" /> My profile <ChevronRight aria-hidden="true" /></Link><Link href="/settings" aria-current={pathname === '/settings' ? 'page' : undefined}><Settings aria-hidden="true" /> Settings <ChevronRight aria-hidden="true" /></Link><div className="account-nav-divider"/><Link href="/stories" aria-current={pathname === '/stories' ? 'page' : undefined}><FileText aria-hidden="true" /> My stories <ChevronRight aria-hidden="true" /></Link><Link href="/events" aria-current={pathname === '/events' ? 'page' : undefined}><CalendarDays aria-hidden="true" /> Events <ChevronRight aria-hidden="true" /></Link>{!accountName && (
  <span className="preview-account-label">NOT SIGNED IN</span>
)}</nav><section className="account-main">{children}</section></div></section>{mobileApp && <nav className="dashboard-bottom-nav" aria-label="Mobile dashboard navigation"><Link href="/dashboard" aria-current={pathname === '/dashboard' ? 'page' : undefined}><Home aria-hidden="true"/><span>Home</span></Link><Link href="/dashboard#projects"><BriefcaseBusiness aria-hidden="true"/><span>Projects</span></Link><Link href="/community"><MessageCircle aria-hidden="true"/><span>Community</span></Link><Link href="/profile" aria-current={pathname === '/profile' ? 'page' : undefined}><UserRound aria-hidden="true"/><span>Profile</span></Link></nav>}<SiteFooter /></main>
}

export function DashboardPage() {
  return (
    <AccountLayout
      eyebrow="YOUR PROJECTS"
      title="Project workspace"
      description="Create projects, follow formal assignments and keep your construction work organised."
      mobileApp
    >
      <ClientProjectsWorkspace />
    </AccountLayout>
  )
}

export function ProfilePage() {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [occupation, setOccupation] = useState('')
  const [area, setArea] = useState('')
  const [bio, setBio] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)

  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const response = await getProfile()

        if (!active) return

        setName(response.user.fullName)
        setUsername(response.profile.username ?? '')
        setOccupation(response.profile.occupation ?? '')
        setArea(response.profile.area ?? '')
        setBio(response.profile.bio ?? '')
        setPhoto(response.profile.photo ?? null)
      } catch (error) {
        if (!active) return

        setLoadError(
          error instanceof Error
            ? error.message
            : 'Unable to load your profile. Please try again.'
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  function changePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setNotice('Choose a JPG, PNG or WebP image smaller than 5 MB.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result)
        setNotice('Photo selected. Save your profile to upload it.')
      } else {
        setNotice('Unable to read the selected photo.')
      }
    }

    reader.onerror = () => {
      setNotice('There was a problem reading your photo.')
    }

    reader.readAsDataURL(file)
    event.target.value = ''
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setSaving(true)

    try {
      const response = await updateProfile({
        fullName: name.trim(),
        username: username.trim().toLowerCase(),
        occupation: occupation.trim(),
        area: area.trim(),
        bio: bio.trim(),
        photo,
      })

      setName(response.user.fullName)
      setUsername(response.profile.username ?? '')
      setOccupation(response.profile.occupation ?? '')
      setArea(response.profile.area ?? '')
      setBio(response.profile.bio ?? '')
      setPhoto(response.profile.photo ?? null)

      setNotice('Your profile has been saved successfully.')

      window.dispatchEvent(new Event('jengopro-profile-updated'))
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Unable to save your profile. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U'

  return (
    <AccountLayout eyebrow="YOUR PUBLIC PRESENCE" title="My profile">
      <div className="account-card profile-card">
        <div className="account-card-heading">
          <div>
            <span className="eyebrow">PROFILE DETAILS</span>
            <h3>Tell the community about you</h3>
            <p>Your profile helps builders understand who they are working with.</p>
          </div>
          <UserRound size={18} />
        </div>

        {loading ? (
          <p role="status">Loading your profile...</p>
        ) : loadError ? (
          <div className="inline-notice" role="alert">
            <div>
              <p>{loadError}</p>
              <p>
                Please <Link href="/login">sign in</Link> and try again.
              </p>
            </div>
          </div>
        ) : (
          <form className="profile-form" onSubmit={saveProfile}>
            <div className="photo-control">
              <div className="profile-photo">
                {photo ? (
                  <img src={photo} alt="Your profile" />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              <div>
                <strong>Profile picture</strong>
                <p>JPG, PNG or WebP · up to 5 MB</p>
                <label className="upload-photo">
                  Choose a photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={changePhoto}
                  />
                </label>
              </div>
            </div>

            <div className="profile-form-grid">
              <label>
                Full name
                <input
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>

              <label>
                Username
                <input
                  required
                  minLength={3}
                  maxLength={24}
                  pattern="[A-Za-z0-9_]+"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  aria-describedby="username-help"
                />
                <small id="username-help">
                  Letters, numbers and underscores only.
                </small>
              </label>

              <label>
                Your role or persona
                <input
                  maxLength={80}
                  value={occupation}
                  onChange={(event) => setOccupation(event.target.value)}
                  placeholder="e.g. Homeowner, contractor, architect"
                />
              </label>

              <label>
                Area
                <input
                  maxLength={100}
                  value={area}
                  onChange={(event) => setArea(event.target.value)}
                  placeholder="e.g. Westlands, Nairobi"
                />
              </label>

              <label className="form-span">
                A little about you
                <textarea
                  rows={4}
                  maxLength={300}
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  placeholder="What are you building or working on?"
                />
                <small>{bio.length}/300 characters</small>
              </label>
            </div>

            <div className="profile-save-row">
              <span>Your changes are saved to your account.</span>
              <button
                className="button button-dark"
                type="submit"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save profile'}
                {!saving && <Check size={15} />}
              </button>
            </div>
          </form>
        )}
      </div>

      {notice && (
        <div className="inline-notice" role="status">
          {notice}
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </AccountLayout>
  )
}

export function SettingsPage() {
  const [settings, setSettings] = useState<AccountSettings | null>(null)
  const [recoveryEmail, setRecoveryEmail] = useState('')
  const [projectAlerts, setProjectAlerts] = useState(true)
  const [communityAlerts, setCommunityAlerts] = useState(true)
  const [visibility, setVisibility] = useState<'public' | 'private'>('public')
  const [privacy, setPrivacy] = useState({
    profilePublic: true,
    postsPublic: true,
    repostsPublic: true,
    professionalDetailsPublic: true,
    activityCountsPublic: true,
  })
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getAccountSettings().then((value) => {
      if (!active) return
      setSettings(value)
      setRecoveryEmail(value.recoveryEmail)
      setProjectAlerts(value.notifyProjectActivity)
      setCommunityAlerts(value.notifyCommunityEvents)
      if (value.visibility) setVisibility(value.visibility)
      setPrivacy({
        profilePublic: value.profilePublic,
        postsPublic: value.postsPublic,
        repostsPublic: value.repostsPublic,
        professionalDetailsPublic: value.professionalDetailsPublic,
        activityCountsPublic: value.activityCountsPublic,
      })
    }).catch((reason) => {
      if (active) setError(reason instanceof Error ? reason.message : 'Unable to load settings.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const updated = await updateAccountSettings({
        recoveryEmail,
        notifyProjectActivity: projectAlerts,
        notifyCommunityEvents: communityAlerts,
        ...privacy,
        ...(settings?.role === 'contractor' ? { visibility } : {}),
      })
      setSettings(updated)
      setNotice('Your account settings have been saved.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to save settings.')
    } finally {
      setSaving(false)
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (newPassword !== confirmPassword) {
      setError('The new password and confirmation do not match.')
      return
    }
    setChangingPassword(true)
    try {
      await changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setNotice('Password updated. Other active sessions have been signed out.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to change password.')
    } finally {
      setChangingPassword(false)
    }
  }

  return <AccountLayout eyebrow="YOUR ACCOUNT, YOUR WAY" title="Settings">
    {loading ? <div className="account-card settings-card" role="status">Loading account settings…</div> : <>
      <form className="settings-stack" onSubmit={saveSettings}>
        <section className="account-card settings-card">
          <div className="account-card-heading"><div><span className="eyebrow">SIGN-IN & RECOVERY</span><h3>Keep your account secure</h3><p>Manage your recovery contact and sign-in protection.</p></div><LockKeyhole size={18}/></div>
          <label className="settings-field">Recovery email
            <input type="email" autoComplete="email" value={recoveryEmail} onChange={(event) => setRecoveryEmail(event.target.value)} placeholder="A backup email address"/>
            <small>{settings?.recoveryEmailVerified ? 'Recovery email verified.' : 'Saved but not verified. Recovery messages are not yet enabled.'}</small>
          </label>
          <div className="settings-switch"><span><strong>Two-step verification</strong><small>Additional sign-in verification is not available yet.</small></span><span className="privacy-status">Coming soon</span></div>
        </section>
        <section className="account-card settings-card">
          <div className="account-card-heading"><div><span className="eyebrow">NOTIFICATIONS</span><h3>Choose what reaches you</h3><p>Save the updates you want to receive.</p></div><Bell size={18}/></div>
          <label className="settings-switch"><span><strong>Project activity</strong><small>Quotes, milestones and project updates.</small></span><input type="checkbox" checked={projectAlerts} onChange={(event) => setProjectAlerts(event.target.checked)}/><span className="switch-track" aria-hidden="true"/></label>
          <label className="settings-switch"><span><strong>Community and events</strong><small>New stories, events and builder tips.</small></span><input type="checkbox" checked={communityAlerts} onChange={(event) => setCommunityAlerts(event.target.checked)}/><span className="switch-track" aria-hidden="true"/></label>
        </section>
        <section className="account-card settings-card">
          <div className="account-card-heading"><div><span className="eyebrow">PROFILE PRIVACY</span><h3>Control what people can see</h3><p>Choose which parts of your public JengoPro profile are visible to other visitors.</p></div><SlidersHorizontal size={18}/></div>
          <label className="settings-switch"><span><strong>Public profile</strong><small>Allow people to open and view your profile.</small></span><input type="checkbox" checked={privacy.profilePublic} onChange={(event) => setPrivacy(value => ({ ...value, profilePublic: event.target.checked }))}/><span className="switch-track" aria-hidden="true"/></label>
          <label className="settings-switch"><span><strong>Posts</strong><small>Show your published community posts on your profile.</small></span><input type="checkbox" checked={privacy.postsPublic} onChange={(event) => setPrivacy(value => ({ ...value, postsPublic: event.target.checked }))}/><span className="switch-track" aria-hidden="true"/></label>
          <label className="settings-switch"><span><strong>Reposts</strong><small>Show posts you have reposted on your profile.</small></span><input type="checkbox" checked={privacy.repostsPublic} onChange={(event) => setPrivacy(value => ({ ...value, repostsPublic: event.target.checked }))}/><span className="switch-track" aria-hidden="true"/></label>
          <label className="settings-switch"><span><strong>Professional details</strong><small>Show your occupation, location and professional biography.</small></span><input type="checkbox" checked={privacy.professionalDetailsPublic} onChange={(event) => setPrivacy(value => ({ ...value, professionalDetailsPublic: event.target.checked }))}/><span className="switch-track" aria-hidden="true"/></label>
          <label className="settings-switch"><span><strong>Activity counts</strong><small>Show post, repost and engagement counts on your profile.</small></span><input type="checkbox" checked={privacy.activityCountsPublic} onChange={(event) => setPrivacy(value => ({ ...value, activityCountsPublic: event.target.checked }))}/><span className="switch-track" aria-hidden="true"/></label>
        </section>
        {settings?.role === 'contractor' && <section className="account-card settings-card">
          <div className="account-card-heading"><div><span className="eyebrow">DIRECTORY VISIBILITY</span><h3>Professional directory visibility</h3><p>Separately control whether your professional profile appears in public searches.</p></div><SlidersHorizontal size={18}/></div>
          <label className="settings-switch"><span><strong>Public professional profile</strong><small>{visibility === 'public' ? 'Your profile appears in the professional directory.' : 'Your profile is hidden from the professional directory.'}</small></span><input type="checkbox" checked={visibility === 'public'} onChange={(event) => setVisibility(event.target.checked ? 'public' : 'private')}/><span className="switch-track" aria-hidden="true"/></label>
        </section>}
        <div className="profile-save-row settings-save"><span>Changes are saved to your Jengopro account.</span><button className="button button-dark" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save settings'} {!saving && <Check size={15}/>}</button></div>
      </form>
      <form className="settings-stack" onSubmit={savePassword}>
        <section className="account-card settings-card">
          <div className="account-card-heading"><div><span className="eyebrow">PASSWORD</span><h3>Change your password</h3><p>Confirm your current password before choosing a new one.</p></div><ShieldCheck size={18}/></div>
          <label className="settings-field">Current password<input type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} placeholder="Current password"/></label>
          <label className="settings-field">New password<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="At least 12 characters"/><small>Other active sessions will be signed out.</small></label>
          <label className="settings-field">Confirm new password<input type="password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Confirm new password"/></label>
          <div className="profile-save-row settings-save"><span>Your current session stays active.</span><button className="button button-dark" type="submit" disabled={changingPassword}>{changingPassword ? 'Updating…' : 'Update password'} {!changingPassword && <Check size={15}/>}</button></div>
        </section>
      </form>
    </>}
    {error && <div className="inline-notice" role="alert">{error}<button type="button" onClick={() => setError('')} aria-label="Dismiss"><X size={14}/></button></div>}
    {notice && <div className="inline-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Dismiss"><X size={14}/></button></div>}
  </AccountLayout>
}
