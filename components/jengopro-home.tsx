'use client'

import { useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Bell, Check, ChevronDown, Construction, HardHat, Menu, Moon, Search, ShieldCheck, Sun, Wrench, X } from 'lucide-react'

const features = [
  { icon: ShieldCheck, title: 'Vetted professionals', copy: 'Find trusted builders, engineers and specialists, all in one place.' },
  { icon: Search, title: 'Clear cost estimates', copy: 'Understand the numbers before you commit to your next build.' },
  { icon: Construction, title: 'Projects, in progress', copy: 'Keep milestones, quotes and site updates moving together.' },
  { icon: HardHat, title: 'A community that knows', copy: 'Get practical answers from people who have been there.' },
]
const topics = [
  { category: 'STRUCTURAL', title: 'Hairline cracks after plastering — should I be concerned?', replies: 18, time: '12 min ago', color: 'lime' },
  { category: 'COSTS & BUDGETS', title: 'What is a fair rate for a 3-bedroom foundation in Nairobi?', replies: 24, time: '38 min ago', color: 'sand' },
  { category: 'MATERIALS', title: 'Best waterproofing options for a flat concrete roof', replies: 9, time: '1 hr ago', color: 'blue' },
]
const steps = [
  { title: 'Spot the issue', detail: 'Photograph it. Add a few details. We’ll help you figure out what comes next.', icon: Search, phone: 'Tell us what you see', sub: 'Crack in the living room wall', label: 'New site issue' },
  { title: 'Compare trusted quotes', detail: 'Get clear, side-by-side proposals from professionals verified for your project.', icon: ShieldCheck, phone: 'Your quotes are in', sub: '3 verified professionals', label: 'Compare estimates' },
  { title: 'Keep work on track', detail: 'Share progress, tick off milestones and keep every decision in one place.', icon: Construction, phone: 'Foundation complete', sub: 'Milestone 2 of 6', label: 'Project update' },
  { title: 'Ask people who know', detail: 'Talk through the tricky parts with owners and experts in your community.', icon: HardHat, phone: 'A pro just replied', sub: '“Check the drain slope first…”', label: 'Community reply' },
]
const plans = [
  { title: 'Free', price: 'KSh 0', description: 'A better way to get started.', items: ['Browse the pro directory', 'Community access', 'Basic cost calculators', '2 project enquiries / month'] },
  { title: 'Pro', price: 'KSh 1,490', description: 'More clarity for your build.', items: ['Unlimited project enquiries', 'Compare multiple quotes', 'Downloadable estimates', 'Project documents & updates'], featured: true },
  { title: 'Pro Plus', price: 'KSh 3,990', description: 'Extra support for the big decisions.', items: ['Everything in Pro', 'Expert estimate review', 'Milestone & snag tracking', 'Priority dispute support'] },
]

export default function JengoproHome() {
  const [dark, setDark] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [annual, setAnnual] = useState(false)
  const [query, setQuery] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [notice, setNotice] = useState('')

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    document.documentElement.classList.toggle('light', !next)
  }
  const announce = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3200)
  }

  return (
    <main className="site-shell">
      <div className="announcement"><span className="announcement-dot" /> Building better starts here <span className="announcement-divider">/</span> Meet your construction community <ArrowRight aria-hidden="true" /></div>
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Jengopro home"><span className="brand-mark"><Construction aria-hidden="true" /></span><span>jengo<span className="brand-accent">pro</span><small>BUILD WITH CONFIDENCE</small></span></a>
        <nav className={mobileMenu ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">
          <a href="#how-it-works">How it works</a><a href="#community">Community</a><a href="#professionals">Find professionals</a><a href="#pricing">Pricing</a>
        </nav>
        <div className="header-actions"><button className="icon-button theme-button" onClick={toggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun /> : <Moon />}</button><button className="signin-button" onClick={() => announce('Sign-in and email verification will be available when an email service is connected.')}>Log in</button><a className="button button-dark header-cta" href="#get-started">Get started <ArrowUpRight /></a><button className="icon-button menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label={mobileMenu ? 'Close navigation menu' : 'Open navigation menu'}>{mobileMenu ? <X /> : <Menu />}</button></div>
      </header>

      <section className="hero" id="home">
        <div className="hero-photo" />
        <div className="hero-overlay" />
        <div className="hero-content">
          <div className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> KENYA&apos;S CONSTRUCTION COMMUNITY</div>
          <h1>Good builds<br />start with <em>good people.</em></h1>
          <p className="hero-copy">Find the right professionals, get straight answers, and move your project forward — with a community in your corner.</p>
          <form className="hero-search" onSubmit={(event) => { event.preventDefault(); document.getElementById('community')?.scrollIntoView({ behavior: 'smooth' }); if (!query.trim()) announce('Try a topic like “roof leak” or “building costs”.') }}>
            <Search aria-hidden="true" /><input aria-label="Describe your construction question" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What are you building or fixing?" /><button type="submit">Find answers <ArrowRight /></button>
          </form>
          <div className="hero-links"><a href="#community">Explore the community <ArrowRight /></a><span>or</span><a href="#get-started">Start a project <ArrowRight /></a></div>
        </div>
        <div className="hero-caption"><span className="caption-rule" /> NAIROBI, KENYA <span>·</span> BUILT TOGETHER</div>
        <div className="hero-pagination"><span className="pagination-current">01</span><span className="pagination-rule" />03<span className="hero-scroll"><ArrowDown /> SCROLL TO EXPLORE</span></div>
        <div className="hero-stats"><div><strong>2,400<span>+</span></strong><small>COMMUNITY MEMBERS</small></div><div><strong>850<span>+</span></strong><small>VERIFIED PROFESSIONALS</small></div><div><strong>1,200<span>+</span></strong><small>PROJECTS MOVING</small></div></div>
      </section>

      <section className="trust-strip" aria-label="Platform benefits"><span><ShieldCheck /> Vetted professionals</span><span><Check /> Honest project advice</span><span><Wrench /> Built for real projects</span><span className="trust-note">A smarter way to build, together.</span></section>

      <section className="section intro-section" id="professionals">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> A BETTER WAY TO BUILD</div><h2>From first question<br />to <em>final handover.</em></h2></div><p>Construction can feel complicated. We bring the people, practical guidance and tools together — so your next step feels a little more certain.</p></div>
        <div className="feature-grid">{features.map(({ icon: Icon, title, copy }, index) => <article className="feature-card" key={title}><div className="feature-top"><span className="feature-index">0{index + 1}</span><span className="feature-icon"><Icon /></span></div><h3>{title}</h3><p>{copy}</p><a href={index === 3 ? '#community' : '#get-started'} aria-label={`Explore ${title}`}>Explore <ArrowUpRight /></a></article>)}</div>
      </section>

      <section className="community-section" id="community"><div className="community-inner"><div className="community-copy"><div className="eyebrow"><span className="eyebrow-line" /> THE JENGOPRO COMMUNITY</div><h2>Real questions.<br /><em>Useful answers.</em></h2><p>From foundation to finishing touches, get honest advice from people who understand the work.</p><a className="button button-lime" href="#get-started">Join the conversation <ArrowRight /></a><div className="community-count"><div className="avatar-stack"><span>JM</span><span>AK</span><span>SO</span><span>+</span></div><p><strong>2,400+ people</strong><br />building better, together</p></div></div>
        <div className="discussion-list"><div className="discussion-header"><span>HAPPENING IN THE COMMUNITY</span><a href="#get-started">View all <ArrowRight /></a></div>{topics.map((topic) => <article className="discussion-card" key={topic.title}><div className={`topic-icon topic-${topic.color}`}><Construction /></div><div className="discussion-main"><span className="topic-category">{topic.category}</span><h3>{topic.title}</h3><div className="discussion-meta"><span>{topic.time}</span><span>·</span><span>{topic.replies} replies</span></div></div><ArrowUpRight className="discussion-arrow" /></article>)}<div className="discussion-footer"><span className="online-indicator" /> 38 people discussing projects right now</div></div></div></section>

      <section className="section process-section" id="how-it-works"><div className="section-heading process-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> YOUR PROJECT, MADE CLEARER</div><h2>One good step<br />at a <em>time.</em></h2></div><p>Big projects get easier when you know what to do next. Jengopro keeps your people and plans in reach.</p></div>
        <div className="process-layout"><div className="step-list">{steps.map(({ title, detail, icon: Icon }, index) => <button key={title} className={`step-item ${activeStep === index ? 'step-active' : ''}`} onClick={() => setActiveStep(index)} aria-pressed={activeStep === index}><span className="step-number">0{index + 1}</span><span className="step-details"><strong>{title}</strong><small>{detail}</small></span><Icon className="step-icon" /></button>)}</div>
          <div className="phone-stage"><div className="phone-decoration decoration-one" /><div className="phone-decoration decoration-two" /><div className="phone"><div className="phone-notch"/><div className="phone-top"><span>9:41</span><span>●●● ▰</span></div><div className="phone-app-header"><span className="phone-logo"><Construction /></span><span>jengopro</span><Bell /></div><div className="phone-greeting">Good morning, James <span>✳</span></div><div className="phone-project-card"><div className="phone-project-photo"/><div className="phone-project-label">YOUR PROJECT</div><h4>Family home · Karen</h4><div className="progress-label"><span>Overall progress</span><b>42%</b></div><div className="progress-track"><span /></div></div><div className="phone-active-label">YOUR NEXT STEP</div><div className="phone-next-step"><div className="phone-step-icon">{(() => { const ActiveIcon = steps[activeStep].icon; return <ActiveIcon /> })()}</div><div><strong>{steps[activeStep].phone}</strong><small>{steps[activeStep].sub}</small></div><ArrowRight /></div><button className="phone-cta" onClick={() => announce('Sign in to continue your project.')}>{steps[activeStep].label} <ArrowRight /></button><div className="phone-bottom"><span>⌂<small>Home</small></span><span>▧<small>Projects</small></span><span>◎<small>Community</small></span><span>◯<small>Profile</small></span></div></div><div className="phone-note"><span>●</span> YOUR PROJECT, ALL IN ONE PLACE</div></div></div>
      </section>

      <section className="pricing-section" id="pricing"><div className="section pricing-inner"><div className="pricing-heading"><div className="eyebrow"><span className="eyebrow-line" /> SIMPLE, HONEST PRICING</div><h2>Good support for<br /><em>every kind of build.</em></h2><p>Start free. Find the plan that fits your next step.</p><div className="billing-toggle"><button className={!annual ? 'billing-active' : ''} onClick={() => setAnnual(false)}>Monthly</button><button className={annual ? 'billing-active' : ''} onClick={() => setAnnual(true)}>Yearly <span>Save 20%</span></button></div></div><div className="plan-grid">{plans.map((plan) => <article key={plan.title} className={`plan-card ${plan.featured ? 'plan-featured' : ''}`}><div className="plan-topline"><span>{plan.title}</span>{plan.featured && <span className="popular-tag">MOST POPULAR</span>}</div><div className="plan-price">{plan.title === 'Free' ? plan.price : `KSh ${(Number(plan.price.replace(/[^0-9]/g, '')) * (annual ? 0.8 : 1)).toLocaleString()}`}<span>/ month</span></div><p className="plan-description">{plan.description}</p><button className={plan.featured ? 'button button-lime plan-button' : 'button button-outline plan-button'} onClick={() => announce(`${plan.title} membership is ready to set up when account services are connected.`)}>Choose {plan.title} <ArrowRight /></button><div className="plan-divider"/><ul>{plan.items.map((item) => <li key={item}><Check />{item}</li>)}</ul></article>)}</div></div></section>

      <section className="final-cta" id="get-started"><div className="final-cta-image"/><div className="final-cta-overlay"/><div className="final-cta-content"><div className="eyebrow"><span className="eyebrow-line"/> YOUR NEXT CHAPTER STARTS HERE</div><h2>Let&apos;s build<br /><em>something good.</em></h2><p>Good people. Clear plans. Better builds.</p><a className="button button-lime" href="#home" onClick={(event) => { event.preventDefault(); announce('Account creation is ready to connect to your email service.') }}>Create your free account <ArrowRight /></a></div></section>

      <footer className="site-footer"><div className="footer-top"><a className="wordmark footer-brand" href="#home"><span className="brand-mark"><Construction /></span><span>jengo<span className="brand-accent">pro</span><small>BUILD WITH CONFIDENCE</small></span></a><p>Making every construction journey<br />a little more certain.</p><div className="footer-links"><a href="#how-it-works">How it works</a><a href="#community">Community</a><a href="#professionals">Find professionals</a><a href="#pricing">Pricing</a><a href="mailto:hello@jengopro.com">Get in touch</a></div><div className="footer-mark"><img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-q9YUxTqjhPtzG57Ih4mcFDWEiOGBMM.png" alt="ICDBO Data Analytics — informing the construction market"/><span>INSIGHTS THAT MOVE US FORWARD</span></div></div><div className="footer-bottom"><span>© 2026 Jengopro. Built for better builds.</span><div><a href="#privacy" onClick={(e) => { e.preventDefault(); announce('Privacy information will be available with account setup.') }}>Privacy</a><a href="#terms" onClick={(e) => { e.preventDefault(); announce('Terms will be available with account setup.') }}>Terms</a><span>Made for the people who build.</span></div><button onClick={toggleTheme} className="footer-theme">{dark ? <Sun /> : <Moon />} {dark ? 'Light' : 'Dark'} mode <ChevronDown /></button></div></footer>
      {notice && <div role="status" className="notice-toast">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification"><X /></button></div>}
    </main>
  )
}
