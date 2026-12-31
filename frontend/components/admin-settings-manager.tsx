'use client'

import { useEffect, useState, type FormEvent } from 'react'
import {
  changePassword,
  getAccountSettings,
  getProfile,
  updateAccountSettings,
  updateProfile,
  type AccountSettings,
  type ProfileResponse,
} from '@/lib/auth'
import { Bell, Check, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'

export function AdminSettingsManager() {
  const [profile, setProfile] = useState<ProfileResponse | null>(null)
  const [settings, setSettings] = useState<AccountSettings | null>(null)
  const [recoveryEmail, setRecoveryEmail] = useState('')
  const [projectAlerts, setProjectAlerts] = useState(true)
  const [communityAlerts, setCommunityAlerts] = useState(true)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPreferences, setSavingPreferences] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let mounted = true

    Promise.all([getProfile(), getAccountSettings()])
      .then(([profileResult, settingsResult]) => {
        if (!mounted) return
        setProfile(profileResult)
        setSettings(settingsResult)
        setRecoveryEmail(settingsResult.recoveryEmail || '')
        setProjectAlerts(settingsResult.notifyProjectActivity)
        setCommunityAlerts(settingsResult.notifyCommunityEvents)
      })
      .catch((reason: unknown) => {
        if (mounted) {
          setError(reason instanceof Error ? reason.message : 'Unable to load administrator settings.')
        }
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => { mounted = false }
  }, [])

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile) return

    setSavingProfile(true)
    setError('')
    setNotice('')

    try {
      const updated = await updateProfile({
        fullName: profile.user.fullName,
        username: profile.profile.username,
        occupation: profile.profile.occupation,
        area: profile.profile.area,
        bio: profile.profile.bio,
        photo: profile.profile.photo,
      })
      setProfile(updated)
      setNotice('Administrator profile updated successfully.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update administrator profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  async function savePreferences(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setSavingPreferences(true)
    setError('')
    setNotice('')

    try {
      const updated = await updateAccountSettings({
        recoveryEmail,
        notifyProjectActivity: projectAlerts,
        notifyCommunityEvents: communityAlerts,
      })
      setSettings(updated)
      setNotice('Administrator notification preferences saved.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to save notification preferences.')
    } finally {
      setSavingPreferences(false)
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

    if (newPassword.length < 12) {
      setError('Your new password must contain at least 12 characters.')
      return
    }

    if (newPassword.length > 128) {
      setError('Your new password must not exceed 128 characters.')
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
      setError(reason instanceof Error ? reason.message : 'Unable to change administrator password.')
    } finally {
      setChangingPassword(false)
    }
  }

  if (loading) {
    return <section className="admin-panel admin-settings-panel" role="status">
      Loading administrator settings…
    </section>
  }

  if (!profile || !settings) {
    return <section className="admin-panel admin-settings-panel">
      <h2>Settings could not be loaded</h2>
      <p>{error || 'The account settings service did not return the required information.'}</p>
      <button className="button button-dark" type="button" onClick={() => window.location.reload()}>
        Retry
      </button>
    </section>
  }

  return (
    <div className="admin-settings-layout">
      {error && <div className="admin-settings-message admin-settings-error" role="alert">{error}</div>}
      {notice && <div className="admin-settings-message admin-settings-success" role="status">{notice}</div>}

      <section className="admin-panel admin-settings-panel">
        <div className="panel-heading">
          <div>
            <h2>Administrator account</h2>
            <p>Manage the profile associated with your administrator login.</p>
          </div>
          <UserRound />
        </div>

        <div className="admin-settings-account">
          <span className="admin-settings-avatar">
            {profile.user.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}
          </span>
          <div>
            <strong>{profile.user.fullName}</strong>
            <span>{profile.user.email}</span>
            <small>Administrator account</small>
          </div>
        </div>

        <form className="admin-settings-form" onSubmit={saveProfile}>
          <label>
            Full name
            <input
              required
              minLength={2}
              maxLength={80}
              value={profile.user.fullName}
              onChange={(event) => setProfile({
                ...profile,
                user: { ...profile.user, fullName: event.target.value },
              })}
            />
          </label>

          <label>
            Username
            <input
              required
              minLength={3}
              maxLength={24}
              pattern="[a-zA-Z0-9_]+"
              value={profile.profile.username}
              onChange={(event) => setProfile({
                ...profile,
                profile: { ...profile.profile, username: event.target.value },
              })}
            />
            <small>Use 3–24 letters, numbers or underscores.</small>
          </label>

          <label>
            Occupation
            <input
              required
              maxLength={80}
              value={profile.profile.occupation}
              onChange={(event) => setProfile({
                ...profile,
                profile: { ...profile.profile, occupation: event.target.value },
              })}
            />
          </label>

          <label>
            Location / area
            <input
              maxLength={100}
              value={profile.profile.area}
              onChange={(event) => setProfile({
                ...profile,
                profile: { ...profile.profile, area: event.target.value },
              })}
            />
          </label>

          <label className="admin-settings-full">
            Bio
            <textarea
              maxLength={300}
              rows={3}
              value={profile.profile.bio}
              onChange={(event) => setProfile({
                ...profile,
                profile: { ...profile.profile, bio: event.target.value },
              })}
            />
            <small>Maximum 300 characters.</small>
          </label>

          <div className="admin-settings-full admin-settings-save-row">
            <span>Your administrator email and role are managed by your account.</span>
            <button className="button button-dark" type="submit" disabled={savingProfile}>
              {savingProfile ? 'Saving…' : 'Save profile'} {!savingProfile && <Check size={15}/>}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-panel admin-settings-panel">
        <div className="panel-heading">
          <div>
            <h2>Notifications and recovery</h2>
            <p>Manage the notification preferences saved to your administrator account.</p>
          </div>
          <Bell />
        </div>

        <form className="admin-settings-form admin-settings-form-single" onSubmit={savePreferences}>
          <label>
            Recovery email
            <input
              type="email"
              maxLength={254}
              value={recoveryEmail}
              onChange={(event) => setRecoveryEmail(event.target.value)}
              placeholder="Backup email address"
            />
            <small>
              {settings.recoveryEmailVerified
                ? 'Your recovery email is verified.'
                : 'This address is saved but has not been verified.'}
            </small>
          </label>

          <label className="admin-settings-toggle">
            <span><strong>Project activity</strong><small>Project updates and activity notifications.</small></span>
            <input type="checkbox" checked={projectAlerts} onChange={(event) => setProjectAlerts(event.target.checked)} />
          </label>

          <label className="admin-settings-toggle">
            <span><strong>Community and events</strong><small>Community stories, events and updates.</small></span>
            <input type="checkbox" checked={communityAlerts} onChange={(event) => setCommunityAlerts(event.target.checked)} />
          </label>

          <div className="admin-settings-save-row">
            <span>Preferences are saved to your account.</span>
            <button className="button button-dark" type="submit" disabled={savingPreferences}>
              {savingPreferences ? 'Saving…' : 'Save preferences'} {!savingPreferences && <Check size={15}/>}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-panel admin-settings-panel">
        <div className="panel-heading">
          <div>
            <h2>Password and security</h2>
            <p>Confirm your current password before changing it.</p>
          </div>
          <ShieldCheck />
        </div>

        <form className="admin-settings-form admin-settings-form-single" onSubmit={savePassword}>
          <label>
            Current password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
            />
          </label>

          <label>
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
            <small>Use at least 12 characters. Other active sessions will be signed out.</small>
          </label>

          <label>
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </label>

          <div className="admin-settings-save-row">
            <span>Your current session remains active.</span>
            <button className="button button-dark" type="submit" disabled={changingPassword}>
              {changingPassword ? 'Updating…' : 'Change password'} {!changingPassword && <Check size={15}/>}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-panel admin-settings-panel admin-settings-limits">
        <div className="panel-heading">
          <div>
            <h2>Platform configuration</h2>
            <p>These controls require dedicated platform-level settings support.</p>
          </div>
          <LockKeyhole />
        </div>
        <div className="admin-settings-coming">
          <strong>Not yet configurable</strong>
          <p>Global platform preferences, administrator role permissions, two-factor authentication and system-wide notification rules are not exposed as editable settings yet.</p>
        </div>
      </section>
    </div>
  )
}
