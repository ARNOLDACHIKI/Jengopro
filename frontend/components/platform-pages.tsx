'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AdminContentManager } from '@/components/admin-content-manager'
import { AdminInquiryManager } from '@/components/admin-inquiry-manager'
import { AdminJobsManager } from '@/components/admin-jobs-manager'
import { AdminSettingsManager } from '@/components/admin-settings-manager'
import { questions } from '@/lib/community-data'
import { IcdboMark } from '@/components/icdbo-mark'
import { getCurrentUser, signIn, signOut, signUp, getProfile, type AuthUser } from '@/lib/auth'
import { SiteNavigation } from '@/components/site-navigation'
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, Bell, BookOpen, BriefcaseBusiness, CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp, ClipboardCheck, Construction, HardHat, Heart, LayoutDashboard, LifeBuoy, LockKeyhole, Mail, MapPin, Menu, MessageCircle, MoreHorizontal, Plus, Search, Settings, Shield, ShieldCheck, SlidersHorizontal, Sparkles, Star, TrendingUp, UserRound, Users, X } from 'lucide-react'

type IconType = typeof Search

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [authNotice, setAuthNotice] = useState('')
  const router = useRouter()

  useEffect(() => {
    let active = true

    getCurrentUser()
      .then((user) => {
        if (active) setCurrentUser(user)
      })
      .catch(() => {
        if (active) setCurrentUser(null)
      })
      .finally(() => {
        if (active) setAuthChecked(true)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleSignOut() {
    setSigningOut(true)
    setAuthNotice('')

    try {
      await signOut()
      setCurrentUser(null)
      setMenuOpen(false)
      router.replace('/')
      router.refresh()
    } catch (error) {
      setAuthNotice(error instanceof Error ? error.message : 'Unable to sign out.')
    } finally {
      setSigningOut(false)
    }
  }

  const dashboardHref = currentUser?.role === 'admin' ? '/admin' : '/dashboard'
  const accountLabel = currentUser?.role === 'admin'
    ? 'Admin account'
    : currentUser?.role === 'contractor'
      ? 'Professional account'
      : 'Client account'

  const initials = currentUser?.fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U'

  return (
    <>
      <header className="feed-header platform-feed-header">
        <button
          className="feed-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <Link className="feed-brand" href="/" aria-label="Jengopro home">
          <span className="feed-brand-icon"><Construction /></span>
          <IcdboMark />
          <span>jengo<span>pro</span></span>
        </Link>

        <form className="feed-search" action="/">
          <Search />
          <label className="sr-only" htmlFor="platform-search">Search discussions</label>
          <input id="platform-search" name="q" placeholder="Search Jengopro" />
        </form>

        <div className="feed-header-actions">
          <Link className="feed-connect" href="/jengoconnect">JengoConnect</Link>

          {authChecked && !currentUser && (
            <>
              <Link className="feed-login" href="/login">Log in</Link>
              <Link className="feed-signup" href="/login">Get started</Link>
            </>
          )}

          {authChecked && currentUser && (
            <>
              <Link className="feed-login" href={dashboardHref}>
                {currentUser.role === 'admin' ? 'Admin console' : 'Dashboard'}
              </Link>

              <details className="account-menu header-auth-menu">
                <summary aria-label="Open account navigation" title="Account navigation">
                  <span>{initials}</span>
                </summary>
                <div className="account-menu-dropdown">
                  <strong>{currentUser.fullName}</strong>
                  <small>{accountLabel}</small>
                  <Link href="/profile"><UserRound /> My profile <ChevronRight /></Link>
                  <Link href="/settings"><Settings /> Settings <ChevronRight /></Link>
                  <Link href="/stories"><BookOpen /> My stories <ChevronRight /></Link>
                  <Link href="/events"><CalendarDays /> Events <ChevronRight /></Link>
                  <button type="button" onClick={handleSignOut} disabled={signingOut}>
                    <LockKeyhole /> {signingOut ? 'Signing out…' : 'Sign out'}
                  </button>
                  {authNotice && <small role="alert">{authNotice}</small>}
                </div>
              </details>
            </>
          )}
        </div>
      </header>
      <SiteNavigation open={menuOpen} platform />
    </>
  )
}

export function AccountMenu() {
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
        setAccountOccupation('')
        setAccountArea('')
      }
    }

    loadAccount()

    window.addEventListener('jengopro-profile-updated', loadAccount)

    return () => {
      active = false
      window.removeEventListener('jengopro-profile-updated', loadAccount)
    }
  }, [])

  const accountInitials = accountName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U'

  return (
    <details
      className="account-menu"
      onMouseEnter={(event) => {
        event.currentTarget.open = true
      }}
      onMouseLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) {
          event.currentTarget.open = false
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          event.currentTarget.open = false
        }
      }}
    >
      <summary aria-label="Open account navigation" title="Account navigation">
        <span>{accountInitials}</span>
      </summary>

      <div className="account-menu-dropdown">
        <strong>{accountName || 'Your account'}</strong>

        <small>
          {[accountOccupation, accountArea].filter(Boolean).join(' · ') ||
            'JengoPro member'}
        </small>

        <Link href="/profile">
          <UserRound aria-hidden="true" />
          My profile
          <ChevronRight aria-hidden="true" />
        </Link>

        <Link href="/settings">
          <Settings aria-hidden="true" />
          Settings
          <ChevronRight aria-hidden="true" />
        </Link>

        <Link href="/stories">
          <BookOpen aria-hidden="true" />
          My stories
          <ChevronRight aria-hidden="true" />
        </Link>

        <Link href="/events">
          <CalendarDays aria-hidden="true" />
          Events
          <ChevronRight aria-hidden="true" />
        </Link>

        {!accountName && (
          <span>NOT SIGNED IN</span>
        )}
      </div>
    </details>
  )
}


export function SiteFooter() {
  return <footer className="site-footer platform-footer"><div className="footer-top"><Link className="wordmark footer-brand" href="/"><span className="brand-mark"><Construction/></span><span>jengo<span className="brand-accent">pro</span><small>BUILD WITH CONFIDENCE</small></span></Link><p>Making every construction journey<br/>a little more certain.</p><div className="footer-links"><Link href="/">Home</Link><Link href="/explore">Explore</Link><Link href="/resources">Resources</Link><Link href="/events">Events</Link><Link href="/profile">Profile</Link><Link href="/settings">Settings</Link><Link href="/pricing">Pricing</Link><Link href="/login">Sign in</Link><Link href="/admin">Admin preview</Link></div><div className="footer-mark"><img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-q9YUxTqjhPtzG57Ih4mcFDWEiOGBMM.png" alt="ICDBO Data Analytics"/><span>INSIGHTS THAT MOVE US FORWARD</span></div></div><div className="footer-bottom"><span>© 2026 Jengopro. Built for better builds.</span><div><span>Privacy</span><span>Terms</span></div><span>Made for the people who build.</span></div></footer>
}

function PageFrame({ children, auth = false }: { children: ReactNode; auth?: boolean }) {
  return <main className={auth ? 'site-shell auth-shell' : 'site-shell'}>{!auth && <SiteHeader/>}{children}{!auth && <SiteFooter/>}</main>
}

function PageIntro({ eyebrow, title, accent, copy, children }: { eyebrow: string; title: string; accent?: string; copy: string; children?: ReactNode }) {
  return <section className="platform-intro"><div className="eyebrow"><span className="eyebrow-line"/>{eyebrow}</div><div className="platform-intro-row"><div><h1>{title} {accent && <em>{accent}</em>}</h1><p>{copy}</p></div>{children}</div></section>
}

type Pro = {
  id: string
  userId: string | null
  displayName: string
  occupation: string
  area: string
  bio: string
  specialties: string[]
  rateLabel: string
  isVerified: boolean
  isDemo: boolean
  visibility: string
}

function isDirectoryProfessional(value: unknown): value is Pro {
  if (!value || typeof value !== 'object') return false
  const professional = value as Record<string, unknown>
  return typeof professional.id === 'string'
    && (professional.userId === null || typeof professional.userId === 'string')
    && typeof professional.displayName === 'string'
    && typeof professional.occupation === 'string'
    && typeof professional.area === 'string'
    && typeof professional.bio === 'string'
    && Array.isArray(professional.specialties)
    && professional.specialties.every((specialty) => typeof specialty === 'string')
    && typeof professional.rateLabel === 'string'
    && typeof professional.isVerified === 'boolean'
    && typeof professional.isDemo === 'boolean'
    && typeof professional.visibility === 'string'
}

export function ProfessionalsPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All professionals')
  const [sortAlphabetically, setSortAlphabetically] = useState(false)
  const [saved, setSaved] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [professionals, setProfessionals] = useState<Pro[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const categories = ['All professionals', 'Contractors', 'Architects', 'Engineers', 'Quantity surveyors']
  useEffect(() => {
    const controller = new AbortController()
    async function loadProfessionals() {
      try {
        const response = await fetch('/api/professionals', { signal: controller.signal })
        let body: unknown
        try {
          body = await response.json()
        } catch {
          throw new Error('The professional directory returned an unreadable response.')
        }
        if (!response.ok) {
          const message = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
            ? body.error
            : 'The professional directory is temporarily unavailable.'
          throw new Error(message)
        }
        if (!body || typeof body !== 'object' || !('professionals' in body)
          || !Array.isArray(body.professionals) || !body.professionals.every(isDirectoryProfessional)) {
          throw new Error('The professional directory returned invalid profile data.')
        }
        setProfessionals(body.professionals)
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(error instanceof Error ? error.message : 'The professional directory is temporarily unavailable.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadProfessionals()
    return () => controller.abort()
  }, [])
  const visible = useMemo(() => {
    const filtered = professionals.filter((pro) => {
      const text = `${pro.displayName} ${pro.occupation} ${pro.area} ${pro.specialties.join(' ')}`.toLowerCase()
      const matchesQuery = text.includes(query.toLowerCase())
      const occupation = pro.occupation.toLowerCase()
      const matchesCategory = category === 'All professionals'
        || occupation.includes(category.replace(/s$/, '').toLowerCase())
        || (category === 'Engineers' && occupation.includes('engineer'))
      return matchesQuery && matchesCategory
    })
    return sortAlphabetically
      ? filtered.sort((left, right) => left.displayName.localeCompare(right.displayName))
      : filtered
  }, [professionals, query, category, sortAlphabetically])
  const toggleSave = (id: string) => setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  return <PageFrame><PageIntro eyebrow="THE PEOPLE BEHIND THE PROJECTS" title="Meet your next" accent="good pro." copy="Browse professional profiles, explore their expertise, and check verification status before you reach out."><div className="pro-intro-aside"><strong>Public</strong><span>professional profiles<br/>and demo listings</span></div></PageIntro><section className="platform-content pro-content"><div className="pro-search-row"><label className="directory-search"><Search/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘architect in Nairobi’" aria-label="Search professionals"/><kbd>⌘ K</kbd></label><button className="filter-button" aria-label="Clear all filters" onClick={() => { setQuery(''); setCategory('All professionals') }}><SlidersHorizontal/> Clear</button><button className="sort-button" onClick={() => setSortAlphabetically(!sortAlphabetically)}>{sortAlphabetically ? 'A–Z' : 'Best match'} <ChevronDown/></button></div><div className="category-pills" role="group" aria-label="Professional categories">{categories.map((item) => <button key={item} className={category === item ? 'category-pill selected' : 'category-pill'} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="directory-summary"><span><strong>{loading ? 'Loading professionals…' : loadError ? 'Directory unavailable' : `${visible.length} professionals`}</strong> {!loading && !loadError && 'available for your project'}</span><span>Demo profiles are labeled</span></div>{loading ? <div className="empty-results"><p>Loading professional profiles…</p></div> : loadError ? <div className="empty-results" role="alert"><h3>We couldn&apos;t load the directory</h3><p>{loadError}</p></div> : visible.length ? <div className="pro-grid">{visible.map((pro, index) => { const name = pro.displayName; const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase(); const tone = ['sage', 'clay', 'moss', 'blue', 'rose', 'gold'][index % 6]; return <article className="pro-card" key={pro.id}><div className="pro-card-head"><div className={`pro-avatar avatar-${tone}`}>{initials}</div><button className={saved.includes(pro.id) ? 'save-pro saved' : 'save-pro'} onClick={() => toggleSave(pro.id)} aria-pressed={saved.includes(pro.id)} aria-label={saved.includes(pro.id) ? `Remove ${name} from saved` : `Save ${name}`}><Heart fill={saved.includes(pro.id) ? 'currentColor' : 'none'}/></button></div><div className="pro-name-row"><h2>{name}</h2>{pro.isVerified && <BadgeCheck aria-label="Verified professional"/>}{pro.isDemo && <span className="pro-demo-label">Demo listing</span>}</div><p className="pro-role">{pro.occupation}</p><p className="pro-location"><MapPin/>{pro.area}</p>{!pro.isVerified && !pro.isDemo && <p className="pro-verification-status">Not yet verified</p>}<div className="pro-specialties">{pro.specialties.map((tag) => <span key={tag}>{tag}</span>)}</div><div className="pro-card-footer"><span>{pro.rateLabel || 'Rate not provided'}</span><Link className="pro-profile-link" href={`/pros/${pro.id}`}>View profile <ArrowRight/></Link></div></article>})}</div> : <div className="empty-results"><Search/><h3>No professionals match those filters</h3><p>Try a different name, specialty or category.</p><button onClick={() => { setQuery(''); setCategory('All professionals') }}>Clear filters</button></div>}<section id="verification-process" className="pro-verification-explanation">
  <div className="verification-explanation-heading">
    <ShieldCheck />
    <div>
      <span>PROFESSIONAL TRUST</span>
      <h2>How professional verification works</h2>
      <p>
        JengoPro reviews professional information and supporting documents
        before granting verified status.
      </p>
    </div>
  </div>

  <div className="verification-steps">
    <article>
      <span>01</span>
      <h3>Create a professional account</h3>
      <p>Register and complete your professional profile.</p>
    </article>

    <article>
      <span>02</span>
      <h3>Submit verification documents</h3>
      <p>Provide the relevant qualifications, identification and supporting evidence.</p>
    </article>

    <article>
      <span>03</span>
      <h3>Administrative review</h3>
      <p>Our team reviews the submitted information and makes a verification decision.</p>
    </article>

    <article>
      <span>04</span>
      <h3>Verification status updated</h3>
      <p>Approved professionals receive a verified badge on their public profiles.</p>
    </article>
  </div>
</section>

<div className="pro-banner"><div className="banner-icon"><ShieldCheck/></div><div><h3>Verified status is reviewed by our team.</h3><p>Unverified listings are clearly marked. Verification is not granted automatically.</p></div><a className="button button-dark" href="#verification-process">
  How verification works <ArrowRight/>
</a></div>{notice && <div role="status" className="notice-toast">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X/></button></div>}</section></PageFrame>
}

export function ProfessionalProfilePage({ professionalId }: { professionalId: string }) {
  type Viewer = {
    id: string
    fullName: string
    role: 'client' | 'contractor' | 'admin'
    isVerified: boolean
  }

  const [professional, setProfessional] = useState<Pro | null>(null)
  const [viewer, setViewer] = useState<Viewer | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [subject, setSubject] = useState('')
  const [projectType, setProjectType] = useState('')
  const [location, setLocation] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadProfile() {
      try {
        const response = await fetch(`/api/professionals/${professionalId}`, {
          signal: controller.signal,
        })

        const body: unknown = await response.json()

        if (!response.ok || !body || typeof body !== 'object' || !('professional' in body) || !isDirectoryProfessional(body.professional)) {
          throw new Error('This professional profile could not be found.')
        }

        setProfessional(body.professional)
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Unable to load this profile.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    async function loadViewer() {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'same-origin',
          signal: controller.signal,
        })
        const body: unknown = await response.json()

        if (
          response.ok &&
          body &&
          typeof body === 'object' &&
          'user' in body &&
          body.user &&
          typeof body.user === 'object' &&
          'id' in body.user &&
          'role' in body.user &&
          'fullName' in body.user &&
          'isVerified' in body.user
        ) {
          const user = body.user as Viewer
          if (['client', 'contractor', 'admin'].includes(user.role)) {
            setViewer(user)
          }
        }
      } catch {
        // Profile viewing remains available if the session check fails.
      }
    }

    void loadProfile()
    void loadViewer()

    return () => controller.abort()
  }, [professionalId])

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')

    if (!professional?.userId) {
      setNotice('This listing cannot receive inquiries.')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractorId: professional.userId,
          subject,
          projectType,
          location,
          message,
        }),
      })

      const body: unknown = await response.json()

      if (!response.ok) {
        const errorMessage =
          body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
            ? body.error
            : 'Your inquiry could not be sent.'
        throw new Error(errorMessage)
      }

      setNotice('Your inquiry has been sent successfully.')
      setSubject('')
      setProjectType('')
      setLocation('')
      setMessage('')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to send your inquiry.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <PageFrame><section className="platform-content"><p>Loading professional profile…</p></section></PageFrame>
  }

  if (error || !professional) {
    return (
      <PageFrame>
        <section className="platform-content">
          <div className="empty-results">
            <h2>Professional not found</h2>
            <p>{error || 'This profile may no longer be available.'}</p>
            <Link className="button button-dark" href="/pros">Back to professionals</Link>
          </div>
        </section>
      </PageFrame>
    )
  }

  const initials = professional.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  const canInquire =
    viewer?.role === 'client' &&
    Boolean(professional.userId) &&
    professional.isVerified &&
    !professional.isDemo

  return (
    <PageFrame>
      <section className="platform-content pro-profile-content">
        <Link className="pro-back-link" href="/pros">← Back to professionals</Link>

        <article className="pro-profile-card">
          <div className="pro-profile-heading">
            <div className="pro-avatar avatar-sage">{initials}</div>
            <div>
              <div className="pro-name-row">
                <h1>{professional.displayName}</h1>
                {professional.isVerified && <BadgeCheck aria-label="Verified professional" />}
              </div>
              <p>{professional.occupation}</p>
              <span className="pro-location"><MapPin /> {professional.area || 'Location not provided'}</span>
            </div>
          </div>

          <div className="pro-profile-status">
            {professional.isVerified
              ? <span><ShieldCheck /> Verified professional</span>
              : <span>Not yet verified</span>}
            {professional.isDemo && <span className="pro-demo-label">Demonstration listing</span>}
          </div>

          <div className="pro-profile-section">
            <h2>About</h2>
            <p>{professional.bio || 'This professional has not added a biography yet.'}</p>
          </div>

          <div className="pro-profile-section">
            <h2>Areas of expertise</h2>
            <div className="pro-specialties">
              {professional.specialties.length
                ? professional.specialties.map((item) => <span key={item}>{item}</span>)
                : <span>Specialties not provided</span>}
            </div>
          </div>

          <div className="pro-profile-section">
            <h2>Professional rate</h2>
            <p>{professional.rateLabel || 'Rate not provided'}</p>
          </div>
        </article>

        <section className="pro-inquiry-card">
          <h2>Contact this professional</h2>

          {!viewer && (
            <>
              <p>Sign in with a client account to send a project inquiry.</p>
              <Link className="button button-dark" href={`/login?next=${encodeURIComponent(`/pros/${professionalId}`)}`}>
                Sign in to continue <ArrowRight />
              </Link>
            </>
          )}

          {viewer && viewer.role !== 'client' && (
            <p>Only client accounts can send professional inquiries.</p>
          )}

          {viewer?.role === 'client' && !canInquire && (
            <p>
              This listing is not currently eligible to receive inquiries.
              Only active, verified professionals can receive project requests.
            </p>
          )}

          {canInquire && (
            <form className="pro-inquiry-form" onSubmit={submitInquiry}>
              <label>
                Inquiry subject
                <input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={160} required placeholder="e.g. Residential house construction" />
              </label>

              <label>
                Project type
                <input value={projectType} onChange={(event) => setProjectType(event.target.value)} maxLength={80} placeholder="e.g. Residential, commercial" />
              </label>

              <label>
                Project location
                <input value={location} onChange={(event) => setLocation(event.target.value)} maxLength={100} placeholder="e.g. Kisumu, Kenya" />
              </label>

              <label>
                Describe your project
                <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2000} required rows={5} placeholder="Explain what you need help with…" />
              </label>

              <button className="button button-dark" type="submit" disabled={submitting}>
                {submitting ? 'Sending inquiry…' : 'Send inquiry'} <ArrowRight />
              </button>
            </form>
          )}

          {notice && <p className="pro-inquiry-notice" role="status">{notice}</p>}
        </section>
      </section>
    </PageFrame>
  )
}


export function JengoConnectPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [professionals, setProfessionals] = useState<Pro[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const categories = ['All', 'Contractors', 'Architects', 'Engineers', 'Quantity surveyors', 'Specialists']

  useEffect(() => {
    const controller = new AbortController()

    async function loadProfessionals() {
      try {
        const response = await fetch('/api/professionals', { signal: controller.signal })
        let body: unknown

        try {
          body = await response.json()
        } catch {
          throw new Error('The professional directory returned an unreadable response.')
        }

        if (!response.ok) {
          const message = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
            ? body.error
            : 'The professional directory is temporarily unavailable.'
          throw new Error(message)
        }

        if (!body || typeof body !== 'object' || !('professionals' in body)
          || !Array.isArray(body.professionals) || !body.professionals.every(isDirectoryProfessional)) {
          throw new Error('The professional directory returned invalid profile data.')
        }

        setProfessionals(body.professionals)
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(error instanceof Error ? error.message : 'Unable to load professionals.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadProfessionals()
    return () => controller.abort()
  }, [])

  const matches = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim()
    const ignoredWords = new Set([
      'a', 'an', 'and', 'at', 'for', 'find', 'get', 'good', 'help',
      'i', 'in', 'me', 'my', 'near', 'of', 'please', 'reliable',
      'the', 'to', 'with', 'someone', 'who', 'can', 'need', 'looking',
    ])

    const synonymGroups = [
      ['solar', 'solar systems', 'solar installer', 'solar installation', 'photovoltaic'],
      ['electrician', 'electrical', 'electric', 'wiring', 'electrical contractor', 'installer'],
      ['architect', 'architecture', 'building design', 'design'],
      ['engineer', 'engineering', 'structural', 'structural design'],
      ['quantity surveyor', 'quantity surveying', 'qs', 'boq', 'bill of quantities', 'cost planning', 'estimator'],
      ['contractor', 'construction', 'builder', 'building contractor', 'residential builds', 'house construction'],
      ['renovation', 'renovations', 'remodelling', 'remodeling', 'refurbishment'],
      ['interior', 'interior design', 'finishes', 'fit-outs', 'fittings'],
      ['project planning', 'project management', 'planning'],
      ['inspection', 'inspections', 'site inspection'],
      ['roofing', 'roofer', 'roof installation', 'roof'],
      ['plumbing', 'plumber', 'pipework'],
      ['masonry', 'mason', 'brickwork', 'bricklayer'],
      ['painting', 'painter'],
      ['carpentry', 'carpenter', 'joinery'],
      ['tiling', 'tiler', 'tiles'],
      ['waterproofing', 'waterproof'],
      ['nairobi', 'kiambu', 'thika', 'ruiru', 'kilimani', 'westlands', 'karen', 'lavington'],
    ]

    const terms = normalizedQuery
      .split(/[^a-z0-9]+/)
      .filter((term) => term.length > 1 && !ignoredWords.has(term))

    const ranked = professionals.map((pro) => {
      const searchable = [
        pro.displayName,
        pro.occupation,
        pro.area,
        pro.bio,
        ...pro.specialties,
      ].join(' ').toLowerCase()

      const matchedTerms: string[] = []
      let score = 0

      for (const term of terms) {
        const group = synonymGroups.find((items) => items.some((item) => item === term || item.includes(term) || term.includes(item)))
        const candidates = group ? [...group, term] : [term]
        const matched = candidates.find((candidate) => searchable.includes(candidate))

        if (matched) {
          matchedTerms.push(term)
          score += searchable.includes(term) ? 5 : 3
          if (pro.occupation.toLowerCase().includes(matched)) score += 3
          if (pro.specialties.some((specialty) => specialty.toLowerCase().includes(matched))) score += 2
          if (pro.area.toLowerCase().includes(matched)) score += 2
        }
      }

      const allTermsMatched = terms.length === 0 || matchedTerms.length === terms.length
      const categoryText = pro.occupation.toLowerCase()
      const matchesCategory = category === 'All'
        || (category === 'Contractors' && categoryText.includes('contractor'))
        || (category === 'Architects' && categoryText.includes('architect'))
        || (category === 'Engineers' && categoryText.includes('engineer'))
        || (category === 'Quantity surveyors' && categoryText.includes('quantity surveyor'))
        || (category === 'Specialists' && !['contractor', 'architect', 'engineer', 'quantity surveyor'].some((word) => categoryText.includes(word)))

      return {
        pro,
        score,
        matchedTerms,
        allTermsMatched,
        matchesCategory,
      }
    })

    return ranked
      .filter((item) => item.matchesCategory && (terms.length === 0 || (item.allTermsMatched && item.score > 0)))
      .sort((a, b) => b.score - a.score || a.pro.displayName.localeCompare(b.pro.displayName))
  }, [professionals, query, category])

  const examples = [
    'Solar installer in Nairobi',
    'Architect for a house project',
    'Building contractor in Kiambu',
    'Quantity surveyor for BOQ and costs',
    'Interior finishes specialist',
  ]

  return (
    <PageFrame>
      <PageIntro
        eyebrow="JENGOCONNECT · PROFESSIONAL DISCOVERY"
        title="Find the right people"
        accent="for your project."
        copy="Describe the work you have in mind. Explore construction professionals by expertise, location and the services listed on their profiles."
      />

      <section className="platform-content jc-discovery">
        <div className="jc-search-panel">
          <div className="jc-search-heading">
            <span className="jc-eyebrow"><Sparkles aria-hidden="true"/> SMART PROJECT MATCHING</span>
            <h2>What do you need help with?</h2>
            <p>Use everyday language. Include the type of work, specialty or location you have in mind.</p>
          </div>

          <label className="jc-search-box">
            <Search aria-hidden="true"/>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="e.g. A reliable solar installer near Nairobi"
              aria-label="Describe the professional you need"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <X aria-hidden="true"/>
              </button>
            )}
          </label>

          <div className="jc-examples">
            <span>TRY:</span>
            {examples.map((example) => (
              <button type="button" key={example} onClick={() => setQuery(example)}>
                {example}
              </button>
            ))}
          </div>

          <div className="jc-search-note">
            <ShieldCheck aria-hidden="true"/>
            <span>Matches are based on information in professional profiles. Verification status is shown separately.</span>
          </div>
        </div>

        <div className="jc-results-heading">
          <div>
            <span className="jc-eyebrow">THE PROFESSIONAL DIRECTORY</span>
            <h2>{query.trim() ? 'Your project matches' : 'Explore professionals'}</h2>
            <p>{query.trim() ? 'Professionals whose listed expertise and location match your search.' : 'Browse the professionals currently listed on JengoPro.'}</p>
          </div>
          <span className="jc-result-count">
            {loading ? 'Loading…' : loadError ? 'Unavailable' : `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`}
          </span>
        </div>

        <div className="jc-category-list" role="group" aria-label="Filter professional categories">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={category === item ? 'jc-category active' : 'jc-category'}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="jc-message">
            <Search aria-hidden="true"/>
            <h3>Finding professionals</h3>
            <p>Loading the latest public professional profiles.</p>
          </div>
        ) : loadError ? (
          <div className="jc-message" role="alert">
            <h3>We couldn't load professional matches</h3>
            <p>{loadError}</p>
            <button type="button" onClick={() => window.location.reload()}>Reload directory</button>
          </div>
        ) : matches.length ? (
          <div className="jc-results-grid">
            {matches.map(({ pro, matchedTerms }) => {
              const initials = pro.displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()

              return (
                <article className="jc-pro-card" key={pro.id}>
                  <div className="jc-pro-top">
                    <span className="jc-avatar">{initials}</span>
                    <div className="jc-status">
                      {pro.isVerified ? (
                        <span className="jc-verified"><BadgeCheck aria-hidden="true"/> Verified</span>
                      ) : pro.isDemo ? (
                        <span className="jc-demo">Demo profile</span>
                      ) : (
                        <span className="jc-unverified">Not verified</span>
                      )}
                    </div>
                  </div>

                  <h3>{pro.displayName}</h3>
                  <p className="jc-pro-occupation">{pro.occupation}</p>
                  <p className="jc-pro-location"><MapPin aria-hidden="true"/> {pro.area || 'Location not provided'}</p>

                  {matchedTerms.length > 0 && (
                    <div className="jc-match-reason">
                      <Sparkles aria-hidden="true"/>
                      <span>Matched: {matchedTerms.join(', ')}</span>
                    </div>
                  )}

                  <div className="jc-specialties">
                    {pro.specialties.map((specialty) => <span key={specialty}>{specialty}</span>)}
                  </div>

                  <div className="jc-card-bottom">
                    <span className="jc-rate">{pro.rateLabel || 'Rate not provided'}</span>
                    <Link href={`/pros/${pro.id}`} className="jc-profile-link">
                      View profile <ArrowRight aria-hidden="true"/>
                    </Link>
                  </div>

                  <p className="jc-contact-note">
                    {pro.isDemo
                      ? 'Demo listing · Direct inquiries are not available for this profile.'
                      : pro.isVerified && pro.userId
                        ? 'Verified professional · View profile to send a project inquiry.'
                        : 'Explore this profile · Direct inquiries require verification.'}
                  </p>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="jc-message">
            <Search aria-hidden="true"/>
            <h3>No matching professionals found</h3>
            <p>Try a broader search, another location, or a different professional category.</p>
            <button type="button" onClick={() => { setQuery(''); setCategory('All') }}>
              Clear search and filters
            </button>
          </div>
        )}

        <div className="jc-trust-panel">
          <div className="jc-trust-icon"><ShieldCheck aria-hidden="true"/></div>
          <div>
            <span className="jc-eyebrow">CONNECT WITH CONFIDENCE</span>
            <h2>Check a profile before you commit.</h2>
            <p>Review a professional's listed expertise, location, rates and verification status. Verified status is reviewed by the JengoPro team; it is not a guarantee of project outcomes.</p>
            <Link href="/pros">Explore the full professional directory <ArrowRight aria-hidden="true"/></Link>
          </div>
        </div>
      </section>
    </PageFrame>
  )
}
const communityFilters = ['All topics', 'Questions', 'Project journals', 'Cost & budgets', 'Materials']

export function CommunityPage({ initialQuestion }: { initialQuestion?: string }) {
  const [filter, setFilter] = useState('All topics')
  const [query, setQuery] = useState('')
  const [showForm, setShowForm] = useState(initialQuestion !== undefined)
  const [newTitle, setNewTitle] = useState(initialQuestion ?? '')
  const [extra, setExtra] = useState<typeof questions>([])
  const [notice, setNotice] = useState('')
  const allQuestions = [...extra, ...questions]
  const filtered = allQuestions.filter((question) => {
    const textMatch = `${question.title} ${question.body} ${question.tag}`.toLowerCase().includes(query.toLowerCase())
    const filterMatch = filter === 'All topics' || (filter === 'Questions' && question.tag !== 'PROJECT JOURNAL') || (filter === 'Project journals' && question.tag === 'PROJECT JOURNAL') || (filter === 'Cost & budgets' && question.tag === 'COSTS & BUDGETS') || (filter === 'Materials' && question.tag === 'MATERIALS')
    return textMatch && filterMatch
  })
  const publishQuestion = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!newTitle.trim()) return; setExtra([{ id: `preview-${Date.now()}`, tag: 'COMMUNITY QUESTION', title: newTitle.trim(), body: 'Your question is ready for community review.', author: 'You', avatar: 'YO', ageMinutes: 0, time: 'just now', replies: 0, views: '1', color: 'lime', accepted: false }, ...extra]); setNewTitle(''); setShowForm(false); setNotice('Your question was added to this preview.') }
  return <PageFrame><PageIntro eyebrow="BETTER BUILDS, SHARED" title="The people’s" accent="build space." copy="A welcoming place to ask, learn and share the things you discover along the way."/><section className="platform-content community-content"><div className="community-welcome"><div className="welcome-copy"><span className="welcome-label"><span className="online-indicator"/> THE COMMUNITY IS HERE</span><h2>Every build has a story.<br/><em>What’s yours?</em></h2><p>Share ideas and learn from people across the construction ecosystem.</p><button className="button button-lime" onClick={() => setShowForm(!showForm)}><Plus/> Ask the community</button></div><div className="welcome-stats"><div><strong>2.4k</strong><span>members</span></div><div><strong>186</strong><span>pros answering</span></div><div><strong>4.8k</strong><span>helpful replies</span></div></div></div>{showForm && <form className="ask-form" onSubmit={publishQuestion}><label htmlFor="question-title">What would you like help with?</label><div><input id="question-title" value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Write a clear, specific question" required/><button className="button button-dark" type="submit">Post question <ArrowRight/></button></div><small>This is a local preview. Posts are not saved to a shared community yet.</small></form>}<div className="community-toolbar"><div className="community-tabs" role="group" aria-label="Filter community topics">{communityFilters.map((item) => <button className={filter === item ? 'community-tab active' : 'community-tab'} key={item} onClick={() => setFilter(item)}>{item}</button>)}</div><label className="community-search"><Search/><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search discussions" placeholder="Search discussions"/></label></div><div className="community-columns"><div className="question-feed"><div className="feed-heading"><span>RECENT DISCUSSIONS</span><button onClick={() => setNotice('Showing newest discussions')}>Newest <ChevronDown/></button></div>{filtered.map((question) => <article className="question-card" key={`${question.author}-${question.title}`}><div className={`topic-icon topic-${question.color}`}><Construction/></div><div className="question-content"><div className="question-topline"><span>{question.tag}</span>{question.accepted && <span className="accepted-tag"><Check/> PRO ANSWER</span>}</div><h3>{question.title}</h3><p>{question.body}</p><div className="question-byline"><span className="mini-avatar">{question.avatar}</span><strong>{question.author}</strong><span>·</span><span>{question.time}</span></div><div className="question-actions"><button onClick={() => setNotice('Sign in to reply to a discussion.')}><MessageCircle/>{question.replies} replies</button><span><Activity/>{question.views} views</span><button onClick={() => setNotice('Sign in to save community posts.')}><ArrowDownRight/> Follow</button></div></div></article>)}{!filtered.length && <div className="empty-results"><CircleHelp/><h3>No discussions found</h3><p>Try another search or category.</p></div>}</div><aside className="community-sidebar"><div className="sidebar-box"><div className="sidebar-box-title"><span>POPULAR TOPICS</span><MoreHorizontal/></div>{['Building costs', 'Waterproofing', 'Project planning', 'Permits & approvals', 'Materials'].map((tag, i) => <button className="popular-topic" key={tag} onClick={() => setQuery(tag)}><span>#{tag.toLowerCase().replaceAll(' ', '-')}</span><small>{[128, 94, 76, 63, 52][i]} posts</small></button>)}</div><div className="sidebar-box pro-answers"><div className="sidebar-box-title"><span>THE PROFESSIONAL DIRECTORY</span></div><p>Browse registered professionals and clearly labeled demonstration listings.</p><Link href="/pros">Meet the pros <ArrowRight/></Link></div></aside></div>{notice && <div role="status" className="notice-toast">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X/></button></div>}</section></PageFrame>
}

const planInfo = [
  { name: 'Free', monthly: 0, yearly: 0, desc: 'A confident first step for every project.', features: ['Browse construction resources', 'Read and join community discussions', 'Basic material calculators', '2 active enquiries each month'], action: 'Get started free' },
  { name: 'Pro', monthly: 1490, yearly: 1190, desc: 'More clarity and control as your build grows.', features: ['Everything in Free', 'Unlimited diagnostic enquiries', 'Multi-quote comparisons', 'PDF estimates and document vault', 'Full contractor license histories'], action: 'Choose Pro', popular: true },
  { name: 'Pro Plus', monthly: 3990, yearly: 3190, desc: 'Extra guidance for your biggest decisions.', features: ['Everything in Pro', 'Expert BOQ estimate audits', 'Milestone and snag tracking', 'Priority dispute mediation', 'Featured directory placement'], action: 'Choose Pro Plus' },
]

export function PricingPage() {
  const [annual, setAnnual] = useState(false)
  const [notice, setNotice] = useState('')
  return <PageFrame><PageIntro eyebrow="PLANS THAT MAKE SENSE" title="Build at your" accent="own pace." copy="Start with the essentials. Add more support when you need it. No surprise fees, just a clearer way forward."/><section className="platform-content pricing-content"><div className="pricing-topline"><div className="billing-toggle"><button className={!annual ? 'billing-active' : ''} onClick={() => setAnnual(false)}>Monthly</button><button className={annual ? 'billing-active' : ''} onClick={() => setAnnual(true)}>Yearly <span>Save 20%</span></button></div><span>Prices shown in Kenyan Shillings</span></div><div className="pricing-route-grid">{planInfo.map((plan) => <article className={`pricing-route-card ${plan.popular ? 'pricing-route-featured' : ''}`} key={plan.name}>{plan.popular && <div className="route-popular"><span>THE MOST POPULAR</span><span>●</span></div>}<div className="plan-topline"><span>{plan.name}</span>{plan.popular && <span className="popular-tag">BEST VALUE</span>}</div><p className="route-plan-desc">{plan.desc}</p><div className="route-price">KSh {annual ? plan.yearly.toLocaleString() : plan.monthly.toLocaleString()}<span>/ month</span></div>{annual && plan.monthly > 0 && <div className="annual-note">Billed annually · Save KSh {((plan.monthly - plan.yearly) * 12).toLocaleString()} a year</div>}<button className={plan.popular ? 'button button-lime route-plan-button' : 'button button-outline route-plan-button'} onClick={() => setNotice('Plan selection is a preview. Membership checkout is not connected yet.')}>{plan.action}<ArrowRight/></button><div className="plan-divider"/><span className="feature-list-label">WHAT&apos;S INCLUDED</span><ul>{plan.features.map((feature) => <li key={feature}><Check/>{feature}</li>)}</ul></article>)}</div><div className="pricing-guarantee"><div className="guarantee-icon"><ShieldCheck/></div><div><strong>Clear terms. No gotchas.</strong><p>Choose a plan when you’re ready. You can change or cancel any time.</p></div><Link href="/community">Questions? Ask the community <ArrowRight/></Link></div><div className="faq-block"><div><div className="eyebrow"><span className="eyebrow-line"/> GOOD TO KNOW</div><h2>A few things<br/><em>you might wonder.</em></h2></div><div className="faq-list"><details><summary>Can I start with the free plan?<ChevronDown/></summary><p>Absolutely. Free is designed to help you explore the directory, join the community and start planning.</p></details><details><summary>What happens if I change plans?<ChevronDown/></summary><p>Plan changes are designed to take effect clearly, with billing details shown before you confirm.</p></details><details><summary>Do plans include contractor fees?<ChevronDown/></summary><p>No. Membership features help you find and manage professionals. Project costs are agreed separately with your pro.</p></details></div></div>{notice && <div role="status" className="notice-toast">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X/></button></div>}</section></PageFrame>
}

export function LoginPage({ initialMode = 'login' }: { initialMode?: 'login' | 'signup' }) {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode)
  const [notice, setNotice] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setSubmitting(true)
    const values = new FormData(event.currentTarget)
    const email = String(values.get('email') ?? '')
    const password = String(values.get('password') ?? '')

    try {
      const authResult = mode === 'signup'
        ? await (async () => {
            const occupation = String(values.get('occupation') ?? '').trim()
            const accountType = String(values.get('accountType') ?? '')
            if (accountType !== 'client' && accountType !== 'professional') {
              throw new Error('Choose a valid account type.')
            }
            return signUp(
              String(values.get('fullName') ?? ''),
              email,
              password,
              accountType,
              occupation,
            )
          })()
        : await signIn(email, password)

      const destination = authResult.user.role === 'admin'
        ? '/admin'
        : '/'

      router.replace(destination)
      router.refresh()
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The account request failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return <PageFrame auth><section className="login-stage"><Link className="auth-back" href="/"><ArrowRight aria-hidden="true"/> Back to home</Link><div className="login-story"><div className="eyebrow hero-eyebrow"><span className="eyebrow-line"/> YOUR NEXT STEP STARTS HERE</div><h1>Let&apos;s build<br/>something <em>good.</em></h1><p>One home, one project, one better decision at a time. You&apos;re in good company.</p><div className="login-quote"><div className="quote-stars" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, index) => <Star key={index} fill="currentColor"/>)}</div><blockquote>“Having the right people in one place made our whole build feel possible.”</blockquote><span>— Mary N., Jengopro member</span></div><div className="login-members"><div className="avatar-stack"><span>JM</span><span>AK</span><span>SO</span><span>+</span></div><span><strong>2,400+ builders</strong><br/>already building together</span></div></div><div className="login-card"><div className="login-card-heading"><span className="brand-mark"><Construction/></span><h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p>{mode === 'login' ? 'Sign in to pick up where you left off.' : 'Join the people making better builds.'}</p></div><form className="login-form" onSubmit={submit} aria-busy={submitting}>{mode === 'signup' && <><label htmlFor="signup-name">Full name</label><div className="login-input"><input id="signup-name" name="fullName" type="text" placeholder="Your full name" required minLength={2} maxLength={80} autoComplete="name"/></div><label htmlFor="signup-account-type">Account type</label><div className="login-input"><select id="signup-account-type" name="accountType" defaultValue="client"><option value="client">Client</option><option value="professional">Professional</option></select></div><label htmlFor="signup-occupation">Your occupation</label><div className="login-input"><input id="signup-occupation" name="occupation" type="text" list="persona-suggestions" placeholder="e.g. Homeowner, architect, engineer" required minLength={2} maxLength={80} autoComplete="organization-title"/></div><datalist id="persona-suggestions"><option value="Homeowner"/><option value="Contractor"/><option value="Architect"/><option value="Engineer"/><option value="Quantity surveyor"/><option value="Manufacturer"/><option value="Supplier"/><option value="Product or service provider"/></datalist><small className="persona-hint">Professionals receive a public profile and are not automatically verified.</small></>}<label htmlFor="login-email">Email address</label><div className="login-input"><Mail/><input id="login-email" name="email" type="email" placeholder="you@example.com" required autoComplete="email"/></div><div className="password-label"><label htmlFor="login-password">Password</label></div><div className="login-input"><LockKeyhole/><input id="login-password" name="password" type={showPassword ? 'text' : 'password'} placeholder="At least 12 characters" required minLength={12} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/><button className="show-password" type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></div><button className="button button-dark login-submit" type="submit" disabled={submitting}>{submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight/></button></form><Link className="login-guest-link" href="/community">Browse the community as a guest <ArrowRight aria-hidden="true" /></Link><p className="signup-switch">{mode === 'login' ? 'New to Jengopro?' : 'Already have an account?'} <button type="button" onClick={() => { setNotice(''); setMode(mode === 'login' ? 'signup' : 'login') }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p><p className="login-terms">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</p></div>{notice && <div role="alert" className="notice-toast">{notice}<button type="button" aria-label="Dismiss" onClick={() => setNotice('')}><X/></button></div>}</section></PageFrame>
}

const adminNav: { label: string; icon: IconType }[] = [
  { label: 'Overview', icon: LayoutDashboard }, { label: 'Users & roles', icon: Users }, { label: 'Pro verification', icon: ShieldCheck }, { label: 'Inquiries & disputes', icon: BriefcaseBusiness }, { label: 'Jobs & assignments', icon: ClipboardCheck }, { label: 'Content moderation', icon: MessageCircle }, { label: 'Blogs & guidelines', icon: BookOpen }, { label: 'Payments', icon: TrendingUp }, { label: 'JengoConnect professionals', icon: HardHat },
]
type AdminVerificationApiItem = {
  id: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  contractorId: string
  contractorName: string
  contractorEmail: string
  message: string | null
  adminNote: string | null
  documents: {
    id: string
    name: string
    mimeType: string
    size: number
  }[]
}

type VerificationQueueItem = {
  id: string
  initials: string
  name: string
  email: string
  type: string
  submitted: string
  status: 'Pending review' | 'Verified' | 'Rejected'
  documents: AdminVerificationApiItem['documents']
}

type AdminDashboardData = {
  user?: { fullName?: string; role?: string }
  counts?: { members?: number; contractors?: number; verified_contractors?: number; suspended_members?: number }
  users?: Array<{ id: string; fullName: string; email: string; role: string; isVerified: boolean; isActive: boolean; createdAt: string }>
  audit?: Array<{ action: string; target_type: string; target_id: string; created_at: string; actor_name?: string }>
  supportCounts?: { total?: number; new?: number; in_progress?: number; resolved?: number }
  inquiryCounts?: { total?: number; open?: number; closed?: number }
}

type AdminProfessional = {
  id: string
  displayName: string
  occupation: string
  area: string
  bio: string
  specialties: string[]
  rateLabel: string
  createdAt: string
  isVerified: boolean
  isSuspended: boolean
  isFeatured: boolean
  visibility: string
  isDemo: boolean
  userId: string | null
}

export function AdminPage() {
  const router = useRouter()
  const [authReady, setAuthReady] = useState(false)
  const [active, setActive] = useState('Overview')
  const [queue, setQueue] = useState<VerificationQueueItem[]>([])
  const [notice, setNotice] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [range, setRange] = useState('Last 30 days')
  const [loadingQueue, setLoadingQueue] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [adminData, setAdminData] = useState<AdminDashboardData | null>(null)
  const [userSearch, setUserSearch] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState('all')
  const [userStatusFilter, setUserStatusFilter] = useState('all')
  const [savingUserId, setSavingUserId] = useState<string | null>(null)
  const [adminSigningOut, setAdminSigningOut] = useState(false)
  const [professionals, setProfessionals] = useState<AdminProfessional[]>([])
  const [creatingProfessional, setCreatingProfessional] = useState(false)
  const [editingProfessional, setEditingProfessional] = useState<AdminProfessional | null>(null)
  const [savingProfessionalId, setSavingProfessionalId] = useState<string | null>(null)

  async function handleAdminSignOut() {
    if (adminSigningOut) return

    setAdminSigningOut(true)
    setNotice('')

    try {
      await signOut()
      router.replace('/login')
      router.refresh()
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to sign out. Please try again.')
      setAdminSigningOut(false)
    }
  }

  const filteredAdminUsers = useMemo(() => {
    const users = adminData?.users ?? []
    const query = userSearch.trim().toLowerCase()

    return users.filter((member) => {
      const matchesSearch = !query
        || member.fullName.toLowerCase().includes(query)
        || member.email.toLowerCase().includes(query)
      const matchesRole = userRoleFilter === 'all'
        || member.role.toLowerCase() === userRoleFilter
      const matchesStatus = userStatusFilter === 'all'
        || (userStatusFilter === 'active' && member.isActive)
        || (userStatusFilter === 'suspended' && !member.isActive)

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [adminData?.users, userSearch, userRoleFilter, userStatusFilter])

  const loadQueue = useCallback(async () => {
    try {
      const response = await fetch('/api/admin', {
        credentials: 'same-origin',
        cache: 'no-store',
      })

      const result = await response.json() as AdminDashboardData & {
        error?: string
        verifications?: AdminVerificationApiItem[]
      }

      if (!response.ok) {
        throw new Error(result.error || 'Unable to load verification applications.')
      }

      const applications = Array.isArray(result.verifications)
        ? result.verifications
        : []

      let inquiryCounts: AdminDashboardData['inquiryCounts']
      try {
        const inquiryResponse = await fetch('/api/admin/inquiries?status=all', {
          credentials: 'same-origin',
          cache: 'no-store',
        })
        if (inquiryResponse.ok) {
          const inquiryResult = await inquiryResponse.json() as {
            counts?: AdminDashboardData['inquiryCounts']
          }
          inquiryCounts = inquiryResult.counts
        }
      } catch {
        // Other dashboard information remains available if inquiry reporting fails.
      }

      setAdminData({ ...result, inquiryCounts })
      setQueue(applications.map((item) => ({
        id: item.id,
        initials: item.contractorName
          .split(/\\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0])
          .join('')
          .toUpperCase(),
        name: item.contractorName,
        email: item.contractorEmail,
        type: 'Professional',
        submitted: new Date(item.createdAt).toLocaleString(),
        status: item.status === 'approved'
          ? 'Verified'
          : item.status === 'rejected'
            ? 'Rejected'
            : 'Pending review',
        documents: Array.isArray(item.documents) ? item.documents : [],
      })))

      try {
        const professionalResponse = await fetch('/api/admin/professionals', {
          credentials: 'same-origin',
          cache: 'no-store',
        })

        const professionalResult = await professionalResponse.json() as {
          professionals?: AdminProfessional[]
          error?: string
        }

        if (!professionalResponse.ok) {
          throw new Error(
            professionalResult.error || 'Unable to load JengoConnect professionals.'
          )
        }

        setProfessionals(
          Array.isArray(professionalResult.professionals)
            ? professionalResult.professionals
            : []
        )
      } catch (error) {
        setNotice(
          error instanceof Error
            ? error.message
            : 'Could not load professional listings.'
        )
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not load verification applications.')
    } finally {
      setLoadingQueue(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    getCurrentUser()
      .then((user) => {
        if (!active) return

        if (!user) {
          router.replace('/login?next=%2Fadmin')
          return
        }

        if (user.role !== 'admin') {
          router.replace('/dashboard')
          return
        }

        setAuthReady(true)
      })
      .catch(() => {
        if (active) router.replace('/login?next=%2Fadmin')
      })

    return () => {
      active = false
    }
  }, [router])

  useEffect(() => {
    if (authReady) void loadQueue()
  }, [authReady, loadQueue])

  const decide = async (id: string, decision: 'approved' | 'rejected') => {
    const applicant = queue.find((item) => item.id === id)
    if (!applicant || applicant.status !== 'Pending review') return

    setSavingId(id)

    try {
      const response = await fetch(`/api/admin/verifications/${id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: decision }),
      })

      const result = await response.json() as { error?: string }

      if (!response.ok) {
        throw new Error(result.error || 'The verification decision could not be saved.')
      }

      setNotice(`${applicant.name}: ${decision === 'approved' ? 'approved and verified' : 'rejected'}.`)
      await loadQueue()
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The verification decision failed.')
    } finally {
      setSavingId(null)
    }
  }
  const toggleMemberStatus = async (member: NonNullable<AdminDashboardData['users']>[number]) => {
    const nextStatus = !member.isActive
    const action = nextStatus ? 'activate' : 'suspend'

    if (!window.confirm(`Are you sure you want to ${action} ${member.fullName}'s account?`)) {
      return
    }

    setSavingUserId(member.id)
    setNotice('')

    try {
      const response = await fetch(`/api/admin/users/${member.id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextStatus }),
      })

      const result = await response.json() as {
        error?: string
        user?: NonNullable<AdminDashboardData['users']>[number]
      }

      if (!response.ok) {
        throw new Error(result.error || `Unable to ${action} this account.`)
      }

      setNotice(`${member.fullName}'s account has been ${nextStatus ? 'activated' : 'suspended'}.`)
      await loadQueue()
    } catch (error) {
      setNotice(error instanceof Error ? error.message : `Could not ${action} this account.`)
    } finally {
      setSavingUserId(null)
    }
  }

  const createProfessional = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (creatingProfessional) return

    const form = event.currentTarget
    const formData = new FormData(form)

    const payload = {
      displayName: String(formData.get('displayName') || ''),
      occupation: String(formData.get('occupation') || ''),
      area: String(formData.get('area') || ''),
      bio: String(formData.get('bio') || ''),
      rateLabel: String(formData.get('rateLabel') || ''),
      specialties: String(formData.get('specialties') || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    }

    setCreatingProfessional(true)
    setNotice('')

    try {
      const response = await fetch('/api/admin/professionals', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const result = await response.json() as {
        professional?: AdminProfessional
        error?: string
      }

      if (!response.ok) {
        throw new Error(
          result.error || 'The professional listing could not be created.'
        )
      }

      const listResponse = await fetch('/api/admin/professionals', {
        credentials: 'same-origin',
        cache: 'no-store',
      })

      const listResult = await listResponse.json() as {
        professionals?: AdminProfessional[]
      }

      if (!listResponse.ok) {
        throw new Error(
          'Professional was saved, but the directory list could not be refreshed.'
        )
      }

      setProfessionals(
        Array.isArray(listResult.professionals)
          ? listResult.professionals
          : []
      )

      form.reset()

      setNotice(
        `${result.professional?.displayName || 'Professional'} was added to JengoConnect as an unverified listing.`
      )
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Could not add the professional.'
      )
    } finally {
      setCreatingProfessional(false)
    }
  }

  const refreshAdminProfessionals = async () => {
    const response = await fetch('/api/admin/professionals', {
      credentials: 'same-origin',
      cache: 'no-store',
    })
    const result = await response.json() as {
      professionals?: AdminProfessional[]
      error?: string
    }
    if (!response.ok) {
      throw new Error(result.error || 'Could not refresh professional listings.')
    }
    setProfessionals(Array.isArray(result.professionals) ? result.professionals : [])
  }

  const updateProfessional = async (
    professional: AdminProfessional,
    changes: Record<string, unknown>,
    successMessage: string,
  ): Promise<boolean> => {
    if (savingProfessionalId) return false
    setSavingProfessionalId(professional.id)
    setNotice('')
    try {
      const response = await fetch(`/api/admin/professionals/${professional.id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
      })
      const result = await response.json() as {
        professional?: AdminProfessional
        error?: string
      }
      if (!response.ok) {
        throw new Error(result.error || 'Could not update this professional.')
      }
      await refreshAdminProfessionals()
      setNotice(successMessage)
      return true
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not update this professional.')
      return false
    } finally {
      setSavingProfessionalId(null)
    }
  }

  const saveProfessional = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingProfessional || savingProfessionalId) return
    const formData = new FormData(event.currentTarget)
    const payload = {
      displayName: String(formData.get('displayName') || ''),
      occupation: String(formData.get('occupation') || ''),
      area: String(formData.get('area') || ''),
      rateLabel: String(formData.get('rateLabel') || ''),
      bio: String(formData.get('bio') || ''),
      specialties: String(formData.get('specialties') || '')
        .split(',').map((item) => item.trim()).filter(Boolean),
      visibility: String(formData.get('visibility') || 'public'),
    }
    const saved = await updateProfessional(
      editingProfessional,
      payload,
      `${payload.displayName}’s profile was updated.`,
    )
    if (saved) setEditingProfessional(null)
  }

  if (!authReady) {
    return (
      <main className="site-shell">
        <section className="account-page">
          <p role="status">Checking administrator access…</p>
        </section>
      </main>
    )
  }

  return <div className="admin-app"><aside className={menuOpen ? 'admin-sidebar admin-sidebar-open' : 'admin-sidebar'}><Link className="admin-logo" href="/"><span className="brand-mark"><Construction/></span><span>jengo<span>pro</span><small>ADMIN CONSOLE</small></span></Link><div className="admin-workspace"><span className="workspace-avatar">J</span><span><strong>Jengopro Kenya</strong><small>Workspace</small></span><ChevronDown/></div><div className="admin-nav-label">WORKSPACE</div><nav className="admin-nav" aria-label="Admin sections">{adminNav.map(({ label, icon: Icon }) => <button className={active === label ? 'admin-nav-item active' : 'admin-nav-item'} key={label} onClick={() => { setActive(label); setMenuOpen(false) }}><Icon/><span>{label}</span>{label === 'Pro verification' && <b>{queue.filter((item) => item.status === 'Pending review').length}</b>}</button>)}</nav><div className="admin-nav-label admin-tools-label">TOOLS</div><button className={active === 'Settings' ? 'admin-nav-item active' : 'admin-nav-item'} onClick={() => { setActive('Settings'); setMenuOpen(false) }}><Settings/><span>Settings</span></button><button className="admin-nav-item" onClick={() => setNotice('Support center is not connected in this prototype.')}><LifeBuoy/><span>Help & support</span></button><div className="admin-sidebar-bottom"><span className="mini-avatar avatar-sage">{(adminData?.user?.fullName || 'Admin').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><span><strong>{adminData?.user?.fullName || 'Administrator'}</strong><small>{adminData?.user?.role || 'Admin'}</small></span><button aria-label="Account options" onClick={() => setNotice('Account options')}>···</button></div></aside><main className="admin-main"><header className="admin-topbar"><button className="admin-mobile-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle admin menu"><Menu/></button><div className="admin-breadcrumb">Admin <span>/</span> {active}</div><div className="admin-top-actions"><button
  type="button"
  className="admin-logout-button"
  onClick={() => void handleAdminSignOut()}
  disabled={adminSigningOut}
  aria-label="Log out of administrator account"
>
  <LogOut aria-hidden="true"/>
  <span>{adminSigningOut ? 'Signing out...' : 'Log out'}</span>
</button><span className="admin-preview-badge"><span/> PREVIEW MODE</span><button className="admin-notification" aria-label="Notifications" onClick={() => setNotice('You’re all caught up.')}><Bell/><i/></button><span className="mini-avatar avatar-sage">{(adminData?.user?.fullName || 'Admin').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span></div></header><section className={`admin-content ${
  active === 'Blogs & guidelines'
    ? 'admin-content-managing'
    : active === 'Overview'
      ? 'admin-content-overview'
      : active === 'Pro verification'
        ? 'admin-content-verification'
        : active === 'Inquiries & disputes'
          ? 'admin-content-inquiries'
          : 'admin-content-other'
}`}><div className="admin-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}</div><h1>{active === 'Overview' ? `Good day, ${adminData?.user?.fullName?.split(/\s+/)[0] || 'Administrator'}` : active}<span>.</span></h1><p>{active === 'Overview' ? 'Here’s what’s happening across the Jengopro community today.' : `Review and manage ${active.toLowerCase()} across your Jengopro workspace.`}</p></div><div className="admin-heading-actions"><button className="admin-range" onClick={() => setRange(range === 'Last 30 days' ? 'Last 7 days' : 'Last 30 days')}><CalendarDays/>{range}<ChevronDown/></button><button className="button button-dark" onClick={() => setNotice('Report export is available when connected to live data.')}>Export report <ArrowUpRight/></button></div></div>{active === 'Blogs & guidelines' && <AdminContentManager onNotice={setNotice} />}
{active === 'Inquiries & disputes' && <AdminInquiryManager />}
{active === 'Jobs & assignments' && <AdminJobsManager />}
{active === 'Settings' && <AdminSettingsManager />}
{active === 'JengoConnect professionals' && (
  <section className="admin-panel admin-professionals-panel">
    <div className="panel-heading">
      <div>
        <h2>Add a professional to JengoConnect</h2>
        <p>Create a public directory listing. This does not create a user account or verify credentials.</p>
      </div>
      <span className="admin-users-total">{professionals.length} added</span>
    </div>

    <form
      className="admin-professional-form"
      onSubmit={(event) => void createProfessional(event)}
    >
      <label>
        <span>Professional or business name *</span>
        <input
          name="displayName"
          required
          minLength={2}
          maxLength={80}
          placeholder="e.g. Jane Wanjiku"
        />
      </label>

      <label>
        <span>Occupation / service *</span>
        <input
          name="occupation"
          required
          minLength={2}
          maxLength={80}
          placeholder="e.g. Registered Architect"
        />
      </label>

      <label>
        <span>Location *</span>
        <input
          name="area"
          required
          minLength={2}
          maxLength={100}
          placeholder="e.g. Kilimani, Nairobi"
        />
      </label>

      <label>
        <span>Rate or pricing description</span>
        <input
          name="rateLabel"
          maxLength={120}
          placeholder="e.g. Quotes on request"
        />
      </label>

      <label className="admin-professional-wide">
        <span>Specialties (separate with commas)</span>
        <input
          name="specialties"
          placeholder="e.g. Structural design, Site inspections"
        />
      </label>

      <label className="admin-professional-wide">
        <span>Short professional bio</span>
        <textarea
          name="bio"
          maxLength={300}
          rows={3}
          placeholder="Describe their experience and services..."
        />
      </label>

      <div className="admin-professional-wide admin-professional-submit">
        <p>
          New listings are public but remain unverified until a registered
          professional completes the normal verification process.
        </p>
        <button
          className="button button-dark"
          type="submit"
          disabled={creatingProfessional}
        >
          {creatingProfessional ? 'Adding professional...' : 'Add to JengoConnect'}
        </button>
      </div>
    </form>

    <div className="panel-heading admin-professional-list-heading">
      <div>
        <h2>Manually added professionals</h2>
        <p>These listings are stored in the professional profiles database.</p>
      </div>
    </div>

    {editingProfessional && (
      <form className="admin-professional-form admin-professional-edit-form"
        onSubmit={(event) => void saveProfessional(event)}>
        <div className="admin-professional-edit-heading admin-professional-wide">
          <div>
            <h3>Edit {editingProfessional.displayName}</h3>
            <p>Changes are saved to the existing database profile.</p>
          </div>
          <button type="button" className="admin-professional-action"
            onClick={() => setEditingProfessional(null)}>Cancel</button>
        </div>
        <label><span>Professional or business name *</span>
          <input name="displayName" required minLength={2} maxLength={80}
            defaultValue={editingProfessional.displayName}/>
        </label>
        <label><span>Occupation / service *</span>
          <input name="occupation" required minLength={2} maxLength={80}
            defaultValue={editingProfessional.occupation}/>
        </label>
        <label><span>Location *</span>
          <input name="area" required minLength={2} maxLength={100}
            defaultValue={editingProfessional.area}/>
        </label>
        <label><span>Rate or pricing description</span>
          <input name="rateLabel" maxLength={120}
            defaultValue={editingProfessional.rateLabel}/>
        </label>
        <label className="admin-professional-wide"><span>Specialties (comma-separated)</span>
          <input name="specialties" defaultValue={editingProfessional.specialties.join(', ')}/>
        </label>
        <label className="admin-professional-wide"><span>Professional bio</span>
          <textarea name="bio" rows={3} maxLength={300}
            defaultValue={editingProfessional.bio}/>
        </label>
        <label><span>Directory visibility</span>
          <select name="visibility" defaultValue={editingProfessional.visibility}>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </label>
        <div className="admin-professional-submit admin-professional-wide">
          <p>Private profiles are hidden from public directory searches.</p>
          <button className="button button-dark" type="submit"
            disabled={savingProfessionalId === editingProfessional.id}>
            {savingProfessionalId === editingProfessional.id ? 'Saving changes...' : 'Save profile'}
          </button>
        </div>
      </form>
    )}

    <div className="verification-table-wrap">
      <table className="verification-table">
        <thead>
          <tr>
            <th>PROFESSIONAL</th>
            <th>OCCUPATION</th>
            <th>LOCATION</th>
            <th>STATUS</th>
            <th>ADMIN ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {professionals.length === 0 ? (
            <tr>
              <td colSpan={5}>No manually added professionals yet.</td>
            </tr>
          ) : professionals.map((professional) => (
            <tr key={professional.id}>
              <td>
                <div className="applicant-cell">
                  <span className="mini-avatar">
                    {professional.displayName
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join('')
                      .toUpperCase()}
                  </span>
                  <span>
                    <strong>{professional.displayName}</strong>
                    <small>
                      {professional.specialties?.join(', ') || 'No specialties provided'}
                    </small>
                  </span>
                </div>
              </td>
              <td>{professional.occupation}</td>
              <td>{professional.area}</td>
              <td>
                <div className="admin-professional-statuses">
                  {professional.isSuspended
                    ? <span className="admin-professional-status suspended">Suspended</span>
                    : professional.isVerified
                      ? <span className="admin-professional-status verified">Directory verified</span>
                      : <span className="admin-professional-status">Unverified</span>}
                  {professional.isFeatured && <span className="admin-professional-status featured">Featured</span>}
                  {professional.visibility === 'private' && <span className="admin-professional-status suspended">Private</span>}
                </div>
              </td>
              <td>
                <div className="admin-professional-actions">
                  <button type="button" className="admin-professional-action"
                    onClick={() => setEditingProfessional(professional)}>Edit profile</button>
                  <button type="button" className="admin-professional-action"
                    disabled={savingProfessionalId === professional.id}
                    onClick={() => void updateProfessional(professional,
                      { isVerified: !professional.isVerified },
                      `${professional.displayName} is now ${professional.isVerified ? 'unverified' : 'directory verified'}.`)}>
                    {professional.isVerified ? 'Unverify' : 'Verify'}
                  </button>
                  <button type="button" className="admin-professional-action"
                    disabled={savingProfessionalId === professional.id}
                    onClick={() => void updateProfessional(professional,
                      { isSuspended: !professional.isSuspended },
                      `${professional.displayName} has been ${professional.isSuspended ? 'reactivated' : 'suspended'}.`)}>
                    {professional.isSuspended ? 'Reactivate' : 'Suspend'}
                  </button>
                  <button type="button" className="admin-professional-action"
                    disabled={savingProfessionalId === professional.id}
                    onClick={() => void updateProfessional(professional,
                      { isFeatured: !professional.isFeatured },
                      `${professional.displayName} has been ${professional.isFeatured ? 'removed from' : 'added to'} featured professionals.`)}>
                    {professional.isFeatured ? 'Unfeature' : 'Feature'}
                  </button>
                  {savingProfessionalId === professional.id && <span className="admin-professional-saving">Saving…</span>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <p className="admin-users-footnote">
      Directory verification is an administrative listing status. It does not
      create a user account or enable enquiries. Professionals must claim their
      profile through registration and complete account verification before
      clients can send enquiries. Suspended and private profiles are hidden
      from the public directory.
    </p>
  </section>
)}
{active === 'Users & roles' && (
  <section className="admin-panel admin-users-panel">
    <div className="panel-heading">
      <div>
        <h2>Member accounts</h2>
        <p>Search, review and manage registered non-administrator accounts.</p>
      </div>
      <span className="admin-users-total">{(adminData?.users ?? []).length} loaded</span>
    </div>

    <div className="admin-user-filters">
      <label className="admin-user-search">
        <Search aria-hidden="true"/>
        <input
          type="search"
          value={userSearch}
          onChange={(event) => setUserSearch(event.target.value)}
          placeholder="Search by name or email..."
          aria-label="Search members by name or email"
        />
      </label>
      <label>
        <span>Role</span>
        <select value={userRoleFilter} onChange={(event) => setUserRoleFilter(event.target.value)}>
          <option value="all">All roles</option>
          <option value="client">Client</option>
          <option value="contractor">Contractor</option>
          <option value="professional">Professional</option>
        </select>
      </label>
      <label>
        <span>Account status</span>
        <select value={userStatusFilter} onChange={(event) => setUserStatusFilter(event.target.value)}>
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </label>
    </div>

    <div className="verification-table-wrap">
      <table className="verification-table admin-users-table">
        <thead>
          <tr>
            <th>MEMBER</th>
            <th>ROLE</th>
            <th>VERIFICATION</th>
            <th>STATUS</th>
            <th>JOINED</th>
            <th>ACTION</th>
          </tr>
        </thead>
        <tbody>
          {!adminData?.users ? (
            <tr><td colSpan={6}>Loading member accounts...</td></tr>
          ) : filteredAdminUsers.length === 0 ? (
            <tr><td colSpan={6}>No member accounts match these filters.</td></tr>
          ) : filteredAdminUsers.map((member) => (
            <tr key={member.id}>
              <td>
                <div className="applicant-cell">
                  <span className="mini-avatar">
                    {member.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
                  </span>
                  <span>
                    <strong>{member.fullName}</strong>
                    <small>{member.email}</small>
                  </span>
                </div>
              </td>
              <td><span className="admin-role-label">{member.role.replace(/_/g, ' ')}</span></td>
              <td>
                {member.role === 'contractor'
                  ? <span className={`review-status ${member.isVerified ? 'status-verified' : 'status-followup'}`}>
                      <i/>{member.isVerified ? 'Verified' : 'Not verified'}
                    </span>
                  : <span className="admin-muted-label">Not applicable</span>}
              </td>
              <td>
                <span className={`review-status ${member.isActive ? 'status-verified' : 'status-followup'}`}>
                  <i/>{member.isActive ? 'Active' : 'Suspended'}
                </span>
              </td>
              <td>{member.createdAt ? new Date(member.createdAt).toLocaleDateString() : '—'}</td>
              <td>
                <button
                  type="button"
                  className={`admin-user-action ${member.isActive ? 'is-suspend' : 'is-activate'}`}
                  disabled={savingUserId === member.id}
                  onClick={() => void toggleMemberStatus(member)}
                >
                  {savingUserId === member.id
                    ? 'Saving...'
                    : member.isActive ? 'Suspend' : 'Activate'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <p className="admin-users-footnote">
      Account changes are recorded in the administrator audit log. Suspending an account also ends its active sessions.
    </p>
  </section>
)}
<div className="admin-stat-grid">{[
  { title: 'Registered members', value: adminData?.counts?.members, icon: Users, note: 'All member accounts' },
  { title: 'Contractors', value: adminData?.counts?.contractors, icon: HardHat, note: `${adminData?.counts?.verified_contractors ?? 0} verified` },
  { title: 'Open enquiries', value: adminData?.inquiryCounts?.open, icon: BriefcaseBusiness, note: `${adminData?.inquiryCounts?.total ?? 0} total enquiries` },
  { title: 'Pending verification', value: queue.filter((item) => item.status === 'Pending review').length, icon: ShieldCheck, note: 'Applications awaiting review' },
].map(({ title, value, icon: Icon, note }) => <article className="admin-stat-card" key={title}><div className="admin-stat-top"><span>{title}</span><Icon/></div><strong>{value === undefined ? '—' : value.toLocaleString()}</strong><div className="admin-stat-bottom"><span>{note}</span></div></article>)}</div><div className="admin-dashboard-grid">
<section className="admin-panel">
<div className="panel-heading"><div><h2>Account overview</h2><p>Live figures from the JengoPro account database</p></div></div>
<div className="conversion-stages">
<div><span>Verified contractors</span><b>{(adminData?.counts?.verified_contractors ?? 0).toLocaleString()}</b></div>
<div><span>Suspended accounts</span><b>{(adminData?.counts?.suspended_members ?? 0).toLocaleString()}</b></div>
<div><span>New support requests</span><b>{(adminData?.supportCounts?.new ?? 0).toLocaleString()}</b></div>
<div><span>Total support requests</span><b>{(adminData?.supportCounts?.total ?? 0).toLocaleString()}</b></div>
</div></section>
<section className="admin-panel">
<div className="panel-heading"><div><h2>Reporting status</h2><p>Data availability</p></div></div>
<p className="chart-disclaimer">Membership, contractor, inquiry, verification and support figures are loaded from the backend. Revenue and visitor-conversion analytics are not currently connected, so no estimates are displayed.</p>
</section></div><section className="admin-panel verification-panel"><div className="panel-heading"><div><div className="verification-title"><h2>Pro verification queue</h2><span>{queue.filter((item) => item.status === 'Pending review').length} to review</span></div><p>Review credentials and update verification status.</p></div><button className="view-queue" onClick={() => setActive('Pro verification')}>View queue <ArrowRight/></button></div><div className="verification-table-wrap"><table className="verification-table"><thead><tr><th>APPLICANT</th><th>SPECIALTY</th><th>SUBMITTED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>
{loadingQueue ? (
  <tr><td colSpan={5}>Loading verification applications...</td></tr>
) : queue.length === 0 ? (
  <tr><td colSpan={5}>No verification applications have been submitted yet.</td></tr>
) : queue.map((item) => (
  <tr key={item.id}>
    <td>
      <div className="applicant-cell">
        <span className="mini-avatar">{item.initials}</span>
        <span>
          <strong>{item.name}</strong>
          <small>{item.email}</small>
        </span>
      </div>
    </td>
    <td>{item.type}</td>
    <td>{item.submitted}</td>
    <td>
      <span className={`review-status ${item.status === 'Verified' ? 'status-verified' : item.status === 'Rejected' ? 'status-followup' : ''}`}>
        <i/>{item.status}
      </span>
    </td>
    <td>
      <div className="review-actions">
        {item.documents.map((document) => (
          <a
            key={document.id}
            href={`/api/admin/verifications/${item.id}/documents/${document.id}`}
            target="_blank"
            rel="noreferrer"
            title={`Download ${document.name}`}
            aria-label={`Download ${document.name}`}
          >
            <ArrowDownRight/>
          </a>
        ))}
        {item.status === 'Pending review' && (
          <>
            <button
              type="button"
              disabled={savingId === item.id}
              onClick={() => void decide(item.id, 'approved')}
              aria-label={`Approve ${item.name}`}
              title="Approve application"
            >
              <Check/>
            </button>
            <button
              type="button"
              disabled={savingId === item.id}
              onClick={() => void decide(item.id, 'rejected')}
              aria-label={`Reject ${item.name}`}
              title="Reject application"
            >
              <X/>
            </button>
          </>
        )}
        {savingId === item.id && <span>Saving...</span>}
      </div>
    </td>
  </tr>
))}
</tbody></table></div></section><div className="admin-bottom-grid">
<section className="admin-panel">
<div className="panel-heading"><div><h2>Community & support</h2><p>Live operational queues</p></div></div>
<div className="pulse-row"><span className="pulse-icon pulse-one"><MessageCircle/></span><span><strong>{(adminData?.supportCounts?.new ?? 0).toLocaleString()} new support requests</strong><small>Awaiting an administrator response</small></span></div>
<div className="pulse-row"><span className="pulse-icon pulse-two"><CircleHelp/></span><span><strong>{(adminData?.supportCounts?.in_progress ?? 0).toLocaleString()} support requests in progress</strong><small>Currently being handled</small></span></div>
<div className="pulse-row"><span className="pulse-icon pulse-three"><ClipboardCheck/></span><span><strong>Community stories</strong><small>Review member posts and comments</small></span><button onClick={() => setActive('Content moderation')}>Review</button></div>
<div className="pulse-row"><span className="pulse-icon pulse-two"><LifeBuoy/></span><span><strong>Support centre</strong><small>Manage member support requests</small></span><button onClick={() => setActive('Help & support')}>Open</button></div>
</section>
<section className="admin-panel admin-activity">
<div className="panel-heading"><div><h2>Recent activity</h2><p>Latest recorded administrator actions</p></div></div>
{(adminData?.audit ?? []).slice(0, 6).map((item, index) => <div className="activity-row" key={`${item.target_id}-${item.action}-${index}`}><span className="activity-icon"><Activity/></span><span><strong>{item.action.replace(/[._]/g, ' ')}</strong><small>{item.actor_name || 'Administrator'} · {item.target_type.replace(/_/g, ' ')}</small></span><time>{new Date(item.created_at).toLocaleDateString()}</time></div>)}
{!adminData?.audit?.length && <p className="chart-disclaimer">No administrator activity has been recorded yet.</p>}
</section></div></section></main>{notice && <div role="status" className="notice-toast">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X/></button></div>}</div>
}
