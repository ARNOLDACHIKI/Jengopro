'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, Clock3, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'
import { SiteFooter, SiteHeader } from '@/components/platform-pages'

const supportPhone = '0711413919'
const supportEmail = 'achikiarnold@gmail.com'
const categories = [
  ['account', 'Account access or suspended account'],
  ['technical', 'Technical issue'],
  ['contractor', 'Contractor profile or verification'],
  ['billing', 'Billing or payments'],
  ['feedback', 'Feedback or suggestion'],
  ['other', 'Something else'],
] as const

export function SupportPage() {
  const { user } = useAuth()
  const [submitted, setSubmitted] = useState(false)
  const [requestId, setRequestId] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submitSupport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = event.currentTarget
    const formData = new FormData(form)
    try {
      const response = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          category: formData.get('category'),
          subject: formData.get('subject'),
          priority: formData.get('priority'),
          message: formData.get('message'),
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Your message could not be sent.')
      setRequestId(result.requestId)
      setSubmitted(true)
      form.reset()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Your message could not be sent. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return <main className="site-shell support-shell">
    <SiteHeader/>
    <section className="support-main">
      <aside className="support-contact-column">
        <p className="support-kicker">GET IN TOUCH</p>
        <h2>Talk to a<br/><em>person.</em></h2>
        <p className="support-contact-intro">For urgent account access problems, you can contact our support team directly.</p>
        <a className="support-contact-card" href={`tel:${supportPhone}`}><span><Phone/></span><small>CALL US</small><strong>{supportPhone}</strong><i>Tap to call <ArrowRight/></i></a>
        <a className="support-contact-card" href={`mailto:${supportEmail}`}><span><Mail/></span><small>EMAIL US</small><strong>{supportEmail}</strong><i>Open email <ArrowRight/></i></a>
        <div className="support-response-note"><Clock3/><span><strong>We’ll follow up by email</strong><small>Messages are sent to the admin support inbox for review.</small></span></div>
        <div className="support-account-help"><MapPin/><span>Having trouble signing in? You can send a support request without logging in.</span></div>
      </aside>

      <section className="support-form-panel">
        {submitted ? <div className="support-success" role="status"><span><Check/></span><p className="support-kicker">MESSAGE RECEIVED</p><h2>We’ve got it.</h2><p>Your request is now in the Jengopro admin support inbox. We’ll use your email to follow up.</p><div className="support-reference">SUPPORT REFERENCE <strong>{requestId}</strong></div><button className="support-submit" type="button" onClick={() => { setSubmitted(false); setRequestId('') }}>Send another message <ArrowRight/></button></div> : <>
          <div className="support-form-heading"><div><p className="support-kicker">SEND A MESSAGE</p><h2>What can we help with?</h2></div><MessageCircle/></div>
          <p className="support-form-description">Share the details and our admin team will review it. You don’t need to sign in, so this also works if your account is suspended.</p>
          <form className="support-form" onSubmit={submitSupport}>
            <div className="support-form-grid">
              <label>Your name<input name="name" autoComplete="name" minLength={2} maxLength={100} defaultValue={user?.fullName ?? ''} required/></label>
              <label>Email for our reply<input name="email" type="email" autoComplete="email" maxLength={254} defaultValue={user?.email ?? ''} required/></label>
              <label>What is this about?<select name="category" defaultValue="account" required>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              <label>Urgency<select name="priority" defaultValue="normal"><option value="normal">Normal</option><option value="high">High — service blocked</option><option value="urgent">Urgent — account access or safety</option></select></label>
              <label className="support-field-wide">Subject<input name="subject" maxLength={160} placeholder="A short summary of the issue" required/></label>
              <label className="support-field-wide">Tell us what happened<textarea name="message" minLength={10} maxLength={5000} rows={7} placeholder="Include any steps that led to the issue and what you expected to happen." required/><small>10–5,000 characters</small></label>
            </div>
            {error && <p className="support-error" role="alert">{error}</p>}
            <div className="support-submit-row"><span><ShieldCheck/> Your message is only shared with Jengopro administrators.</span><button className="support-submit" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send to support'} <ArrowRight/></button></div>
          </form>
        </>}
      </section>
    </section>
    <section className="support-faq-strip"><span>NEED ANOTHER ROUTE?</span><p>Browse common build topics in our community, or review the verified professionals directory.</p><div><Link href="/community">Visit community <ArrowRight/></Link><Link href="/pros">Find a professional <ArrowRight/></Link></div></section>
    <SiteFooter/>
  </main>
}
