'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AdminContentManager } from '@/components/admin-content-manager'
import { useAuth } from '@/components/auth-provider'
import { BrandLogo } from '@/components/brand-logo'
import { HeaderAccountActions } from '@/components/header-account-actions'
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Activity, ArrowRight, ArrowUpRight, BadgeCheck, Bell, BookOpen, BriefcaseBusiness, CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp, ClipboardCheck, Construction, HardHat, Heart, LayoutDashboard, LifeBuoy, LockKeyhole, Mail, MapPin, Menu, MessageCircle, Moon, MoreHorizontal, Search, Settings, Shield, ShieldCheck, SlidersHorizontal, Star, Sun, TrendingUp, UserRound, Users, X } from 'lucide-react'
import { CommunityStoryFeed } from '@/components/community-story-feed'

type IconType = typeof Search

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Professionals', href: '/pros' },
  { label: 'Community', href: '/community' },
  { label: 'Blog', href: '/blog' },
  { label: 'Events', href: '/events' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Support', href: '/support' },
  { label: 'Dashboard', href: '/dashboard' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const savedTheme = window.localStorage.getItem('jengopro-theme')
    const isDark = savedTheme ? savedTheme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
    setDark(isDark)
    document.documentElement.classList.toggle('dark', isDark)
    document.documentElement.classList.toggle('light', !isDark)
  }, [])
  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    document.documentElement.classList.toggle('light', !next)
    window.localStorage.setItem('jengopro-theme', next ? 'dark' : 'light')
  }

  return <><div className="announcement"> BUILT FOR THE PEOPLE WHO BUILD <span className="announcement-divider">/</span> GOOD BUILDS START HERE <ArrowRight aria-hidden="true"/></div><header className="site-header platform-header"><BrandLogo className="wordmark" /><nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">{navItems.map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? 'page' : undefined} className={pathname === item.href ? 'platform-nav-active' : ''}>{item.label}</Link>)}</nav><div className="header-actions"><AccountMenu/><button className="icon-button theme-button" onClick={toggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun/> : <Moon/>}</button><HeaderAccountActions/><button className="icon-button menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}>{menuOpen ? <X/> : <Menu/>}</button></div></header></>
}

export function AccountMenu() {
  const { user, error, isLoading, signOut } = useAuth()
  const [notice, setNotice] = useState('')
  const initials = user?.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || (isLoading ? '…' : 'G')

  async function handleSignOut() {
    setNotice('')
    try {
      await signOut()
    } catch (signOutError) {
      setNotice(signOutError instanceof Error ? signOutError.message : 'Could not sign out. Please try again.')
    }
  }

  return <details className="account-menu" onMouseEnter={(event) => { event.currentTarget.open = true }} onMouseLeave={(event) => { if (!event.currentTarget.contains(document.activeElement)) event.currentTarget.open = false }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.open = false }}><summary aria-label="Open account navigation" title="Account navigation"><span>{initials}</span></summary><div className="account-menu-dropdown"><strong>{user?.fullName || 'Your account'}</strong><small>{user ? `${user.email} · ${user.role === 'client' ? 'Client' : user.role === 'admin' ? 'Administrator' : 'Contractor'}` : isLoading ? 'Checking session…' : 'Not signed in'}</small>{user?.role === 'admin' && <Link href="/admin"><ShieldCheck aria-hidden="true"/>Admin console<ChevronRight aria-hidden="true"/></Link>}{user?.role === 'contractor' && <Link href="/contractor"><HardHat aria-hidden="true"/>Pro workspace<ChevronRight aria-hidden="true"/></Link>}<Link href="/dashboard"><Activity aria-hidden="true"/>Overview<ChevronRight aria-hidden="true"/></Link><Link href="/profile"><UserRound aria-hidden="true"/>My profile<ChevronRight aria-hidden="true"/></Link><Link href="/settings"><Settings aria-hidden="true"/>Settings<ChevronRight aria-hidden="true"/></Link><Link href="/stories"><BookOpen aria-hidden="true"/>My stories<ChevronRight aria-hidden="true"/></Link><Link href="/events"><CalendarDays aria-hidden="true"/>Events<ChevronRight aria-hidden="true"/></Link>{user ? <button type="button" className="account-signout" onClick={handleSignOut}>Sign out</button> : !isLoading && <Link href="/login">Sign in<ChevronRight aria-hidden="true"/></Link>}{(error || notice) && <span role="status">{notice || error}</span>}</div></details>
}

export function SiteFooter() {
  return <footer className="site-footer platform-footer"><div className="footer-top"><BrandLogo className="wordmark footer-brand" /><p>Making every construction journey<br/>a little more certain.</p><div className="footer-links"><Link href="/pros">Find professionals</Link><Link href="/community">Community</Link><Link href="/blog">Blog</Link><Link href="/events">Events</Link><Link href="/dashboard">Dashboard</Link><Link href="/profile">Profile</Link><Link href="/settings">Settings</Link><Link href="/pricing">Pricing</Link><Link href="/support">Support</Link><a href="tel:0711413919">Call 0711413919</a><a href="mailto:achikiarnold@gmail.com">Email support</a><HeaderAccountActions showPrimaryAction={false} sessionClassName="footer-account-action" /><Link href="/admin">Admin preview</Link></div><div className="footer-mark"><span>INSIGHTS THAT MOVE US FORWARD</span></div></div><div className="footer-bottom"><span>© 2026 Jengopro. Built for better builds.</span><div><span>Privacy</span><span>Terms</span></div><span>Made for the people who build.</span></div></footer>
}

function PageFrame({ children }: { children: ReactNode }) {
  return <main className="site-shell"><SiteHeader/>{children}<SiteFooter/></main>
}

function PageIntro({ eyebrow, title, accent, copy, children }: { eyebrow: string; title: string; accent?: string; copy: string; children?: ReactNode }) {
  return <section className="platform-intro"><div className="eyebrow"><span className="eyebrow-line"/>{eyebrow}</div><div className="platform-intro-row"><div><h1>{title} {accent && <em>{accent}</em>}</h1><p>{copy}</p></div>{children}</div></section>
}

type Pro = { initials: string; name: string; role: string; location: string; rating: string; reviews: number; projects: number; specialties: string[]; verified: boolean; tone: string; rate: string }
type VerifiedProfessional = { id: string; fullName: string; occupation: string; area: string; bio: string; username: string; photo: string | null }
const professionals: Pro[] = [
  { initials: 'MW', name: 'Maina Wanjiku', role: 'Registered Civil Engineer', location: 'Kilimani, Nairobi', rating: '4.9', reviews: 48, projects: 26, specialties: ['Structural design', 'Site inspections'], verified: true, tone: 'sage', rate: 'From KSh 4,500 / visit' },
  { initials: 'JO', name: 'Joseph Otieno', role: 'Residential Building Contractor', location: 'Westlands, Nairobi', rating: '4.8', reviews: 36, projects: 19, specialties: ['Residential builds', 'Renovations'], verified: true, tone: 'clay', rate: 'Quotes on request' },
  { initials: 'AK', name: 'Amina Kariuki', role: 'Architect & Project Consultant', location: 'Karen, Nairobi', rating: '5.0', reviews: 31, projects: 22, specialties: ['Architecture', 'Project planning'], verified: true, tone: 'moss', rate: 'From KSh 6,000 / consult' },
  { initials: 'DM', name: 'David Mwangi', role: 'Quantity Surveyor', location: 'Ruiru, Kiambu', rating: '4.9', reviews: 27, projects: 34, specialties: ['Cost planning', 'BOQ preparation'], verified: true, tone: 'blue', rate: 'From KSh 3,500 / consult' },
  { initials: 'GW', name: 'Grace Wambui', role: 'Interior Finishes Specialist', location: 'Lavington, Nairobi', rating: '4.7', reviews: 22, projects: 17, specialties: ['Interior finishes', 'Fit-outs'], verified: true, tone: 'rose', rate: 'Quotes on request' },
  { initials: 'PK', name: 'Peter Kamau', role: 'Electrical & Solar Contractor', location: 'Thika, Kiambu', rating: '4.8', reviews: 19, projects: 28, specialties: ['Electrical', 'Solar systems'], verified: true, tone: 'gold', rate: 'From KSh 2,800 / visit' },
]

export function ProfessionalsPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All professionals')
  const [sortByRating, setSortByRating] = useState(false)
  const [saved, setSaved] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const { user } = useAuth()
  const [verifiedProfessionals, setVerifiedProfessionals] = useState<VerifiedProfessional[]>([])
  const [contactProfessional, setContactProfessional] = useState<VerifiedProfessional | null>(null)
  const [contactSubject, setContactSubject] = useState('')
  const [contactProject, setContactProject] = useState('')
  const [contactLocation, setContactLocation] = useState('')
  const [contactMessage, setContactMessage] = useState('')
  const [contactBusy, setContactBusy] = useState(false)
  const [contactError, setContactError] = useState('')
  useEffect(() => {
    let active = true
    fetch('/api/professionals', { cache: 'no-store' })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Could not load verified professionals.')
        return result.professionals as VerifiedProfessional[]
      })
      .then((result) => { if (active) setVerifiedProfessionals(result) })
      .catch((error: unknown) => {
        if (active) setNotice(error instanceof Error ? error.message : 'Could not load verified professionals.')
      })
    return () => { active = false }
  }, [])
  const categories = ['All professionals', 'Contractors', 'Architects', 'Engineers', 'Quantity surveyors']
  const visible = useMemo(() => professionals.filter((pro) => {
    const text = `${pro.name} ${pro.role} ${pro.location} ${pro.specialties.join(' ')}`.toLowerCase()
    const matchesQuery = text.includes(query.toLowerCase())
    const matchesCategory = category === 'All professionals' || pro.role.toLowerCase().includes(category.replace(/s$/, '').toLowerCase()) || (category === 'Engineers' && pro.role.includes('Engineer'))
    return matchesQuery && matchesCategory
  }).sort((left, right) => sortByRating ? Number(right.rating) - Number(left.rating) : 0), [query, category, sortByRating])
  const visibleVerified = useMemo(() => verifiedProfessionals.filter((pro) => {
    const text = `${pro.fullName} ${pro.occupation} ${pro.area} ${pro.bio}`.toLowerCase()
    const matchesQuery = text.includes(query.toLowerCase())
    const categoryTerm = category === 'Contractors' ? 'contractor' : category === 'Quantity surveyors' ? 'quantity surveyor' : category === 'All professionals' ? '' : category.slice(0, -1).toLowerCase()
    return matchesQuery && (!categoryTerm || pro.occupation.toLowerCase().includes(categoryTerm))
  }), [verifiedProfessionals, query, category])
  const toggleSave = (name: string) => setSaved((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name])
  async function sendInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!contactProfessional) return
    if (user?.role !== 'client') {
      setContactError(user ? 'Only client accounts can contact professionals.' : 'Sign in with a client account to message this professional.')
      return
    }
    setContactBusy(true)
    setContactError('')
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractorId: contactProfessional.id,
          subject: contactSubject,
          projectType: contactProject,
          location: contactLocation,
          message: contactMessage,
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not send your inquiry.')
      setContactProfessional(null)
      setContactSubject('')
      setContactProject('')
      setContactLocation('')
      setContactMessage('')
      setNotice(`Your inquiry has been sent to ${contactProfessional.fullName}.`)
    } catch (error) {
      setContactError(error instanceof Error ? error.message : 'Could not send your inquiry.')
    } finally {
      setContactBusy(false)
    }
  }
  return <PageFrame><PageIntro eyebrow="THE PEOPLE BEHIND THE PROJECTS" title="Meet your next" accent="good pro." copy="Find skilled, verified construction professionals near you. Compare expertise, explore past work and shortlist the right fit."><div className="pro-intro-aside"><strong>{verifiedProfessionals.length || '—'}</strong><span>verified professionals<br/>on Jengopro</span></div></PageIntro><section className="platform-content pro-content"><div className="pro-search-row"><label className="directory-search"><Search/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘architect in Nairobi’" aria-label="Search professionals"/><kbd>⌘ K</kbd></label><button className="filter-button" aria-label="Clear all filters" onClick={() => { setQuery(''); setCategory('All professionals') }}><SlidersHorizontal/> Clear</button><button className="sort-button" onClick={() => setSortByRating(!sortByRating)}>{sortByRating ? 'Top rated' : 'Best match'} <ChevronDown/></button></div><div className="category-pills" role="group" aria-label="Professional categories">{categories.map((item) => <button key={item} className={category === item ? 'category-pill selected' : 'category-pill'} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="directory-summary"><span><strong>{visibleVerified.length} verified professionals</strong> accepting client inquiries</span><span><span className="online-indicator"/> Verified accounts only</span></div>{visibleVerified.length ? <div className="pro-grid live-pro-grid">{visibleVerified.map((pro) => <article className="pro-card live-pro-card" key={pro.id}><div className="pro-card-head"><div className="pro-avatar avatar-sage">{pro.photo ? <img src={pro.photo} alt=""/> : pro.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</div><span className="live-pro-badge"><BadgeCheck/> Verified</span></div><div className="pro-name-row"><h2>{pro.fullName}</h2><BadgeCheck aria-label="Verified professional"/></div><p className="pro-role">{pro.occupation}</p><p className="pro-location"><MapPin/>{pro.area || 'Kenya'}</p>{pro.bio && <p className="live-pro-bio">{pro.bio}</p>}<div className="pro-card-footer"><span>Account verified</span><button onClick={() => { setContactProfessional(pro); setContactSubject('Project inquiry'); setContactError('') }}>Message professional <MessageCircle/></button></div></article>)}</div> : <div className="empty-results live-pro-empty"><ShieldCheck/><h3>No verified professionals match those filters yet</h3><p>Registered contractors appear here after an admin approves their submitted credentials.</p></div>}{visible.length ? <div className="pro-grid">{visible.map((pro) => <article className="pro-card" key={pro.name}><div className="pro-card-head"><div className={`pro-avatar avatar-${pro.tone}`}>{pro.initials}</div><button className={saved.includes(pro.name) ? 'save-pro saved' : 'save-pro'} onClick={() => toggleSave(pro.name)} aria-pressed={saved.includes(pro.name)} aria-label={saved.includes(pro.name) ? `Remove ${pro.name} from saved` : `Save ${pro.name}`}><Heart fill={saved.includes(pro.name) ? 'currentColor' : 'none'}/></button></div><div className="pro-name-row"><h2>{pro.name}</h2>{pro.verified && <BadgeCheck aria-label="Verified professional"/>}</div><p className="pro-role">{pro.role}</p><p className="pro-location"><MapPin/>{pro.location}</p><div className="pro-rating"><span><Star fill="currentColor"/> {pro.rating}</span><span>({pro.reviews} reviews)</span><i/><span>{pro.projects} projects</span></div><div className="pro-specialties">{pro.specialties.map((tag) => <span key={tag}>{tag}</span>)}</div><div className="pro-card-footer"><span>{pro.rate}</span><button onClick={() => setNotice(`Profile preview for ${pro.name}. These are example profiles; client messaging is available for verified Jengopro accounts above.`)}>Example profile <ArrowRight/></button></div></article>)}</div> : <div className="empty-results"><Search/><h3>No example profiles match those filters</h3><p>Try a different name, specialty or category.</p><button onClick={() => { setQuery(''); setCategory('All professionals') }}>Clear filters</button></div>}<div className="pro-banner"><div className="banner-icon"><ShieldCheck/></div><div><h3>Every Verified Pro is checked by our team.</h3><p>Licenses, project history and professional references reviewed before they earn the badge.</p></div><button className="button button-dark" onClick={() => setNotice('Our team reviews professional licenses, project history, and references before listing a Verified Pro.')}>How verification works <ArrowRight/></button></div>{contactProfessional && <div className="inquiry-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !contactBusy) setContactProfessional(null) }}><section className="inquiry-modal" role="dialog" aria-modal="true" aria-labelledby="inquiry-modal-title"><header><div><span className="eyebrow">START A PROJECT CONVERSATION</span><h2 id="inquiry-modal-title">Message {contactProfessional.fullName}</h2></div><button type="button" onClick={() => setContactProfessional(null)} aria-label="Close inquiry form"><X/></button></header>{user?.role === 'client' ? <form onSubmit={sendInquiry}><label>What do you need?<input required maxLength={160} value={contactSubject} onChange={(event) => setContactSubject(event.target.value)}/></label><div className="inquiry-modal-grid"><label>Project type<input maxLength={80} value={contactProject} onChange={(event) => setContactProject(event.target.value)} placeholder="e.g. Home renovation"/></label><label>Location<input maxLength={100} value={contactLocation} onChange={(event) => setContactLocation(event.target.value)} placeholder="Town or neighbourhood"/></label></div><label>Your message<textarea required maxLength={2000} rows={5} value={contactMessage} onChange={(event) => setContactMessage(event.target.value)} placeholder="Share a little about the project and what support you need."/></label>{contactError && <p role="alert" className="inquiry-modal-error">{contactError}</p>}<button className="button button-dark" type="submit" disabled={contactBusy}>{contactBusy ? 'Sending…' : 'Send inquiry'} <ArrowRight/></button></form> : <div className="inquiry-signin-message"><p>{user ? 'Only client accounts can start a project inquiry.' : 'Sign in with your client account to start a private conversation.'}</p>{!user && <Link className="button button-dark" href="/login">Sign in <ArrowRight/></Link>}{contactError && <p role="alert" className="inquiry-modal-error">{contactError}</p>}</div>}</section></div>}{notice && <div role="status" className="notice-toast">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X/></button></div>}</section></PageFrame>
}

export function CommunityPage() {
  return <PageFrame>
    <PageIntro eyebrow="BETTER BUILDS, SHARED" title="The people’s" accent="build space." copy="Browse real discussions, ask questions, and learn from homeowners and verified professionals."/>
    <section className="platform-content community-content">
      <CommunityStoryFeed variant="community"/>
    </section>
  </PageFrame>
}

const planInfo = [
  { name: 'Free', monthly: 0, yearly: 0, desc: 'A confident first step for every project.', features: ['Browse the verified directory', 'Read community discussions', 'Basic material calculators', 'Project timeline and updates'], action: 'Get started free' },
  { name: 'Pro', monthly: 1490, yearly: 1190, desc: 'More clarity and control as your build grows.', features: ['Everything in Free', 'Advanced project tracking', 'Multi-quote comparisons', 'PDF estimates and document vault', 'Full contractor license histories'], action: 'Choose Pro', popular: true },
  { name: 'Pro Plus', monthly: 3990, yearly: 3190, desc: 'Extra guidance for your biggest decisions.', features: ['Everything in Pro', 'Expert BOQ estimate audits', 'Milestone and snag tracking', 'Priority dispute mediation', 'Featured directory placement'], action: 'Choose Pro Plus' },
]

export function PricingPage() {
  const [annual, setAnnual] = useState(false)
  const [notice, setNotice] = useState('')
  return <PageFrame><PageIntro eyebrow="PLANS THAT MAKE SENSE" title="Build at your" accent="own pace." copy="Start with the essentials. Add more support when you need it. No surprise fees, just a clearer way forward."/><section className="platform-content pricing-content"><div className="pricing-topline"><div className="billing-toggle"><button className={!annual ? 'billing-active' : ''} onClick={() => setAnnual(false)}>Monthly</button><button className={annual ? 'billing-active' : ''} onClick={() => setAnnual(true)}>Yearly <span>Save 20%</span></button></div><span>Prices shown in Kenyan Shillings</span></div><div className="pricing-route-grid">{planInfo.map((plan) => <article className={`pricing-route-card ${plan.popular ? 'pricing-route-featured' : ''}`} key={plan.name}>{plan.popular && <div className="route-popular"><span>THE MOST POPULAR</span><span>●</span></div>}<div className="plan-topline"><span>{plan.name}</span>{plan.popular && <span className="popular-tag">BEST VALUE</span>}</div><p className="route-plan-desc">{plan.desc}</p><div className="route-price">KSh {annual ? plan.yearly.toLocaleString() : plan.monthly.toLocaleString()}<span>/ month</span></div>{annual && plan.monthly > 0 && <div className="annual-note">Billed annually · Save KSh {((plan.monthly - plan.yearly) * 12).toLocaleString()} a year</div>}{plan.name === 'Free' ? <Link className="button button-outline route-plan-button" href="/signup">{plan.action}<ArrowRight/></Link> : <button className={plan.popular ? 'button button-lime route-plan-button' : 'button button-outline route-plan-button'} onClick={() => setNotice('Plan selection is a preview. Membership checkout is not connected yet.')}>{plan.action}<ArrowRight/></button>}<div className="plan-divider"/><span className="feature-list-label">WHAT&apos;S INCLUDED</span><ul>{plan.features.map((feature) => <li key={feature}><Check/>{feature}</li>)}</ul></article>)}</div><div className="pricing-guarantee"><div className="guarantee-icon"><ShieldCheck/></div><div><strong>Clear terms. No gotchas.</strong><p>Choose a plan when you’re ready. You can change or cancel any time.</p></div><Link href="/community">Questions? Ask the community <ArrowRight/></Link></div><div className="faq-block"><div><div className="eyebrow"><span className="eyebrow-line"/> GOOD TO KNOW</div><h2>A few things<br/><em>you might wonder.</em></h2></div><div className="faq-list"><details><summary>Can I start with the free plan?<ChevronDown/></summary><p>Absolutely. Free is designed to help you explore the directory, join the community and start planning.</p></details><details><summary>What happens if I change plans?<ChevronDown/></summary><p>Plan changes are designed to take effect clearly, with billing details shown before you confirm.</p></details><details><summary>Do plans include contractor fees?<ChevronDown/></summary><p>No. Membership features help you find and manage professionals. Project costs are agreed separately with your pro.</p></details></div></div>{notice && <div role="status" className="notice-toast">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X/></button></div>}</section></PageFrame>
}

export function LoginPage() {
  const [role, setRole] = useState<'Client' | 'Contractor'>('Client')
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [notice, setNotice] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setNotice('Authentication is a visual prototype. No account or session was created.') }
  return <PageFrame><section className="login-stage"><div className="login-story"><div className="eyebrow hero-eyebrow"><span className="eyebrow-line"/> YOUR NEXT STEP STARTS HERE</div><h1>Let&apos;s build<br/>something <em>good.</em></h1><p>One home, one project, one better decision at a time. You&apos;re in good company.</p><div className="login-quote"><div className="quote-stars" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, index) => <Star key={index} fill="currentColor"/>)}</div><blockquote>“Having the right people in one place made our whole build feel possible.”</blockquote><span>— Mary N., Jengopro member</span></div><div className="login-members"><div className="avatar-stack"><span>JM</span><span>AK</span><span>SO</span><span>+</span></div><span><strong>2,400+ builders</strong><br/>already building together</span></div></div><div className="login-card"><div className="login-card-heading"><BrandLogo className="login-card-brand"/><h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p>{mode === 'login' ? 'Sign in to pick up where you left off.' : 'Join the people making better builds.'}</p></div><div className="role-picker" role="group" aria-label="Choose your account type">{(['Client', 'Contractor'] as const).map((item) => <button className={role === item ? 'role-option role-selected' : 'role-option'} key={item} onClick={() => setRole(item)}>{item === 'Client' ? <Users/> : <HardHat/>}{item}</button>)}</div><form className="login-form" onSubmit={submit}><label htmlFor="login-email">Email address</label><div className="login-input"><Mail/><input id="login-email" type="email" placeholder="you@example.com" required autoComplete="email"/></div><div className="password-label"><label htmlFor="login-password">Password</label><button type="button" onClick={() => setNotice('Password reset is not connected in this preview.')}>Forgot password?</button></div><div className="login-input"><LockKeyhole/><input id="login-password" type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters" required minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'}/><button className="show-password" type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></div><button className="button button-dark login-submit" type="submit">{mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight/></button></form><div className="login-separator"><span/>or continue with<span/></div><button className="google-button" onClick={() => setNotice('Google sign-in is not connected in this prototype.')}><span>G</span> Continue with Google</button><Link className="login-guest-link" href="/community">Browse the community as a guest <ArrowRight aria-hidden="true" /></Link><p className="signup-switch">{mode === 'login' ? 'New to Jengopro?' : 'Already have an account?'} <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p><p className="login-terms">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</p></div>{notice && <div role="status" className="notice-toast">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X/></button></div>}</section></PageFrame>
}

const adminNav: { label: string; icon: IconType }[] = [
  { label: 'Overview', icon: LayoutDashboard }, { label: 'Users & roles', icon: Users }, { label: 'Pro verification', icon: ShieldCheck }, { label: 'Inquiries & disputes', icon: BriefcaseBusiness }, { label: 'Content moderation', icon: MessageCircle }, { label: 'Blogs & guidelines', icon: BookOpen }, { label: 'Payments', icon: TrendingUp },
]
const verificationQueue = [
  { initials: 'NK', name: 'Nairobi Keystone Builders', type: 'General contractor', submitted: 'Today, 09:42', status: 'Pending review' },
  { initials: 'MO', name: 'Mumbi Otieno', type: 'Registered architect', submitted: 'Today, 08:15', status: 'Pending review' },
  { initials: 'AB', name: 'Apex Build & Design', type: 'Building contractor', submitted: 'Yesterday', status: 'Needs follow-up' },
  { initials: 'JM', name: 'James Mwangi', type: 'Electrical contractor', submitted: 'Yesterday', status: 'Pending review' },
]

export function AdminPage() {
  const [active, setActive] = useState('Overview')
  const [queue, setQueue] = useState(verificationQueue)
  const [notice, setNotice] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [range, setRange] = useState('Last 30 days')
  const decide = (name: string, decision: 'Verified' | 'Needs follow-up') => { setQueue((current) => current.map((item) => item.name === name ? { ...item, status: decision } : item)); setNotice(`${name}: marked ${decision.toLowerCase()}.`) }
  return <div className="admin-app"><aside className={menuOpen ? 'admin-sidebar admin-sidebar-open' : 'admin-sidebar'}><BrandLogo className="admin-logo" /><div className="admin-workspace"><span className="workspace-avatar">J</span><span><strong>Jengopro Kenya</strong><small>Workspace</small></span><ChevronDown/></div><div className="admin-nav-label">WORKSPACE</div><nav className="admin-nav" aria-label="Admin sections">{adminNav.map(({ label, icon: Icon }) => <button className={active === label ? 'admin-nav-item active' : 'admin-nav-item'} key={label} onClick={() => { setActive(label); setMenuOpen(false) }}><Icon/><span>{label}</span>{label === 'Pro verification' && <b>12</b>}</button>)}</nav><div className="admin-nav-label admin-tools-label">TOOLS</div><button className="admin-nav-item" onClick={() => setNotice('Settings are not connected in this prototype.')}><Settings/><span>Settings</span></button><button className="admin-nav-item" onClick={() => setNotice('Support center is not connected in this prototype.')}><LifeBuoy/><span>Help & support</span></button><div className="admin-sidebar-bottom"><span className="mini-avatar avatar-sage">JN</span><span><strong>Janet Njoroge</strong><small>Super Admin</small></span><button aria-label="Account options" onClick={() => setNotice('Account options')}>···</button></div></aside><main className="admin-main"><header className="admin-topbar"><button className="admin-mobile-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle admin menu"><Menu/></button><div className="admin-breadcrumb">Admin <span>/</span> {active}</div><div className="admin-top-actions"><span className="admin-preview-badge"><span/> PREVIEW MODE</span><button className="admin-notification" aria-label="Notifications" onClick={() => setNotice('You’re all caught up.')}><Bell/><i/></button><span className="mini-avatar avatar-sage">JN</span></div></header><section className={`admin-content ${active === 'Blogs & guidelines' ? 'admin-content-managing' : ''}`}><div className="admin-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> THURSDAY, 26 NOVEMBER 2026</div><h1>{active === 'Overview' ? 'Good morning, Janet' : active}<span>.</span></h1><p>{active === 'Overview' ? 'Here’s what’s happening across the Jengopro community today.' : `Review and manage ${active.toLowerCase()} across your Jengopro workspace.`}</p></div><div className="admin-heading-actions"><button className="admin-range" onClick={() => setRange(range === 'Last 30 days' ? 'Last 7 days' : 'Last 30 days')}><CalendarDays/>{range}<ChevronDown/></button><button className="button button-dark" onClick={() => setNotice('Report export is available when connected to live data.')}>Export report <ArrowUpRight/></button></div></div>{active === 'Blogs & guidelines' && <AdminContentManager onNotice={setNotice} />}<div className="admin-stat-grid">{[{ title: 'Active members', value: '2,418', change: '+12.8%', icon: Users, fill: '82%' }, { title: 'Active enquiries', value: '186', change: '+8.2%', icon: BriefcaseBusiness, fill: '63%' }, { title: 'Monthly revenue', value: 'KSh 1.84m', change: '+18.4%', icon: TrendingUp, fill: '71%' }, { title: 'Pending verification', value: String(queue.filter((item) => item.status !== 'Verified').length + 8), change: 'Needs attention', icon: ShieldCheck, fill: '39%', alert: true }].map(({ title, value, change, icon: Icon, fill, alert }) => <article className="admin-stat-card" key={title}><div className="admin-stat-top"><span>{title}</span><Icon/></div><strong>{value}</strong><div className="admin-stat-bottom"><span className={alert ? 'stat-alert' : 'stat-positive'}>{!alert && <TrendingUp/>}{change}</span><span>vs previous period</span></div><div className="stat-sparkline"><span style={{ width: fill }}/></div></article>)}</div><div className="admin-dashboard-grid"><section className="admin-panel revenue-panel"><div className="panel-heading"><div><h2>Platform activity</h2><p>Membership and engagement overview</p></div><button onClick={() => setNotice('Chart data is illustrative preview data.')} aria-label="More chart options"><MoreHorizontal/></button></div><div className="chart-legend"><span><i className="legend-lime"/>New members</span><span><i className="legend-dark"/>Active enquiries</span></div><div className="bar-chart" aria-label="Illustrative bar chart of monthly platform activity">{[['May','52','31'],['Jun','69','44'],['Jul','57','39'],['Aug','82','53'],['Sep','67','48'],['Oct','92','63'],['Nov','78','57']].map(([month, a, b]) => <div className="chart-column" key={month}><div className="chart-bars"><span style={{ height: `${a}%` }}/><span style={{ height: `${b}%` }}/></div><small>{month}</small></div>)}</div><div className="chart-disclaimer">Illustrative sample data · connect a data source for live reporting.</div></section><section className="admin-panel conversion-panel"><div className="panel-heading"><div><h2>Signup conversion</h2><p>Guest visitors becoming members</p></div><button aria-label="More conversion options" onClick={() => setNotice('Conversion data is illustrative preview data.')}><MoreHorizontal/></button></div><div className="conversion-number">8.6% <span>↑ 1.2%</span></div><div className="conversion-track"><span/></div><div className="conversion-stages"><div><span>Site visitors</span><b>28,410</b></div><div><span>Started sign-up</span><b>3,920</b></div><div><span>Joined Jengopro</span><b>2,418</b></div></div><div className="conversion-foot"><span className="online-indicator"/> Conversion is trending up this month</div></section></div><section className="admin-panel verification-panel"><div className="panel-heading"><div><div className="verification-title"><h2>Pro verification queue</h2><span>{queue.filter((item) => item.status !== 'Verified').length} to review</span></div><p>Review credentials and update verification status.</p></div><button className="view-queue" onClick={() => setActive('Pro verification')}>View queue <ArrowRight/></button></div><div className="verification-table-wrap"><table className="verification-table"><thead><tr><th>APPLICANT</th><th>SPECIALTY</th><th>SUBMITTED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{queue.map((item) => <tr key={item.name}><td><div className="applicant-cell"><span className="mini-avatar">{item.initials}</span><strong>{item.name}</strong></div></td><td>{item.type}</td><td>{item.submitted}</td><td><span className={`review-status ${item.status === 'Verified' ? 'status-verified' : item.status === 'Needs follow-up' ? 'status-followup' : ''}`}><i/>{item.status}</span></td><td><div className="review-actions"><button onClick={() => decide(item.name, 'Verified')} aria-label={`Verify ${item.name}`}><Check/></button><button onClick={() => decide(item.name, 'Needs follow-up')} aria-label={`Request follow-up from ${item.name}`}><MoreHorizontal/></button></div></td></tr>)}</tbody></table></div></section><div className="admin-bottom-grid"><section className="admin-panel"><div className="panel-heading"><div><h2>Community pulse</h2><p>Content from the last 24 hours</p></div><button aria-label="Community pulse options"><MoreHorizontal/></button></div><div className="pulse-row"><span className="pulse-icon pulse-one"><MessageCircle/></span><span><strong>64 new discussions</strong><small>Across 8 community topics</small></span><b>+14%</b></div><div className="pulse-row"><span className="pulse-icon pulse-two"><CircleHelp/></span><span><strong>112 questions answered</strong><small>31 accepted pro answers</small></span><b>+8%</b></div><div className="pulse-row"><span className="pulse-icon pulse-three"><ClipboardCheck/></span><span><strong>18 reports to review</strong><small>Community moderation queue</small></span><button onClick={() => setActive('Content moderation')}>Review</button></div></section><section className="admin-panel admin-activity"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest workspace updates</p></div><button aria-label="Activity options"><MoreHorizontal/></button></div>{[{ icon: Shield, text: 'New verification application received', who: 'Nairobi Keystone Builders', when: '9 min ago' }, { icon: Users, text: 'New member joined Jengopro', who: 'Wanjiku M.', when: '24 min ago' }, { icon: BriefcaseBusiness, text: 'Project enquiry submitted', who: 'Karen home extension', when: '42 min ago' }].map(({ icon: Icon, text, who, when }) => <div className="activity-row" key={text}><span className="activity-icon"><Icon/></span><span><strong>{text}</strong><small>{who}</small></span><time>{when}</time></div>)}</section></div></section></main>{notice && <div role="status" className="notice-toast">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X/></button></div>}</div>
}
