'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, HardHat, LockKeyhole, Mail, UserRound, Users } from 'lucide-react'
import { BrandLogo } from '@/components/brand-logo'
import { useAuth } from '@/components/auth-provider'
import { SiteFooter, SiteHeader } from '@/components/platform-pages'

export function AuthLoginPage({ initialMode = 'login' }: { initialMode?: 'login' | 'signup' }) {
  const router = useRouter()
  const { refresh } = useAuth()
  const [role, setRole] = useState<'client' | 'contractor'>('client')
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode)
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    const formData = new FormData(event.currentTarget)
    const password = String(formData.get('password') || '')
    const fullName = String(formData.get('fullName') || '').trim()
    if (mode === 'signup' && password !== formData.get('confirmPassword')) {
      setNotice('The passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch(`/api/auth/${mode === 'signup' ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.get('email'),
          password,
          ...(mode === 'signup' ? { fullName, role } : {}),
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not complete your request.')
      await refresh()
      router.push('/dashboard')
    } catch (requestError) {
      setNotice(requestError instanceof Error ? requestError.message : 'Could not reach the account service. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="site-shell">
    <SiteHeader />
    <section className="login-stage">
      <div className="login-story">
        <div className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> YOUR NEXT STEP STARTS HERE</div>
        <h1>Let&apos;s build<br />something <em>good.</em></h1>
        <p>One home, one project, one better decision at a time. You&apos;re in good company.</p>
        <div className="login-quote"><blockquote>“Having the right people in one place made our whole build feel possible.”</blockquote><span>— Mary N., Jengopro member</span></div>
      </div>
      <div className="login-card">
        <div className="login-card-heading">
          <BrandLogo className="login-card-brand" />
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p>{mode === 'login' ? 'Sign in to pick up where you left off.' : 'Join the people making better builds.'}</p>
        </div>
        {mode === 'signup' && <div className="role-picker" role="group" aria-label="Choose your account type">
          {(['client', 'contractor'] as const).map((item) => <button type="button" className={role === item ? 'role-option role-selected' : 'role-option'} key={item} onClick={() => setRole(item)}>
            {item === 'client' ? <Users /> : <HardHat />}{item === 'client' ? 'Client' : 'Contractor'}
          </button>)}
        </div>}
        <form className="login-form" onSubmit={submit}>
          {mode === 'signup' && <>
            <label htmlFor="account-full-name">Full name</label>
            <div className="login-input"><UserRound /><input id="account-full-name" name="fullName" autoComplete="name" minLength={2} maxLength={80} placeholder="Your name" required /></div>
          </>}
          <label htmlFor="account-email">Email address</label>
          <div className="login-input"><Mail /><input id="account-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="you@example.com" required /></div>
          <label htmlFor="account-password">Password</label>
          <div className="login-input"><LockKeyhole /><input id="account-password" name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={12} maxLength={128} placeholder="At least 12 characters" required /></div>
          {mode === 'signup' && <>
            <label htmlFor="account-confirm-password">Confirm password</label>
            <div className="login-input"><LockKeyhole /><input id="account-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={128} placeholder="Enter your password again" required /></div>
          </>}
          {mode === 'login' && <button className="forgot-password" type="button" onClick={() => setNotice('Password reset is not set up yet. Please contact support if you cannot access your account.')}>Forgot password?</button>}
          <button className="button button-dark login-submit" type="submit" disabled={submitting}>{submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight /></button>
        </form>
        <Link className="login-guest-link" href="/community">Browse the community as a guest <ArrowRight aria-hidden="true" /></Link>
        <p className="signup-switch">{mode === 'login' ? 'New to Jengopro?' : 'Already have an account?'} <button type="button" onClick={() => { setNotice(''); setMode(mode === 'login' ? 'signup' : 'login') }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
        <p className="login-terms">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</p>
      </div>
      {notice && <div role="alert" className="notice-toast">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}>×</button></div>}
    </section>
    <SiteFooter />
  </main>
}
