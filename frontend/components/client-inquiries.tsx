'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowRight, MessageCircle, Send, X } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'

type Inquiry = {
  id: string
  subject: string
  counterpartName: string
  lastMessage: string
  lastMessageAt: string
  unreadCount: number
}
type Message = { id: string; body: string; createdAt: string; senderId: string; senderName: string }
type Thread = { id: string; subject: string; status: string }

async function readJson(response: Response) {
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

export function ClientInquiriesPanel() {
  const { user } = useAuth()
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [thread, setThread] = useState<{ inquiry: Thread; messages: Message[] } | null>(null)
  const [reply, setReply] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const loadInquiries = useCallback(async () => {
    try {
      const result = await readJson(await fetch('/api/inquiries', { cache: 'no-store' }))
      setInquiries(result.inquiries)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load your inquiries.')
    }
  }, [])

  useEffect(() => {
    if (user?.role === 'client') void loadInquiries()
  }, [user, loadInquiries])

  async function openThread(id: string) {
    setError('')
    try {
      const result = await readJson(await fetch(`/api/inquiries/${id}`, { cache: 'no-store' }))
      setThread(result)
      await loadInquiries()
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load this conversation.')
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
      await openThread(thread.inquiry.id)
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not send your reply.')
    } finally {
      setBusy(false)
    }
  }

  if (user?.role !== 'client') return null

  return <section className="account-card client-inquiries-panel">
    <header className="client-inquiries-heading"><div><span className="eyebrow">YOUR PROFESSIONAL CONNECTIONS</span><h2><MessageCircle/> Direct messages</h2><p>Keep project conversations with verified professionals together.</p></div><Link href="/pros">Find a pro <ArrowRight/></Link></header>
    {error && <div className="client-inquiry-error" role="alert">{error}<button type="button" onClick={() => setError('')} aria-label="Dismiss"><X/></button></div>}
    {inquiries.length ? <div className="client-inquiries-layout">
      <div className="client-inquiries-list">{inquiries.map((inquiry) => <button type="button" key={inquiry.id} className={thread?.inquiry.id === inquiry.id ? 'selected' : ''} onClick={() => void openThread(inquiry.id)}><span><strong>{inquiry.counterpartName}{inquiry.unreadCount > 0 && <i/>}</strong><small>{inquiry.subject}</small><small>{inquiry.lastMessage}</small></span><time>{inquiry.lastMessageAt ? new Date(inquiry.lastMessageAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''}</time></button>)}</div>
      <div className="client-inquiry-conversation">
        {thread ? <>
          <div className="client-thread-heading"><strong>{inquiries.find((inquiry) => inquiry.id === thread.inquiry.id)?.counterpartName || 'Professional'}</strong><small>{thread.inquiry.subject}</small></div>
          <div className="client-thread-messages">{thread.messages.map((message) => <article key={message.id} className={message.senderId === user.id ? 'mine' : ''}><small>{message.senderName} · {new Date(message.createdAt).toLocaleString()}</small><p>{message.body}</p></article>)}</div>
          {thread.inquiry.status === 'open' ? <form className="client-thread-reply" onSubmit={sendReply}><textarea value={reply} maxLength={2000} onChange={(event) => setReply(event.target.value)} placeholder="Write a reply…" rows={2} required/><button type="submit" disabled={busy || !reply.trim()} aria-label="Send reply"><Send/></button></form> : <p className="client-inquiry-closed">This inquiry has been closed.</p>}
        </> : <div className="client-inquiry-empty"><MessageCircle/><strong>Select a conversation</strong><span>Open a message to discuss your project with a professional.</span></div>}
      </div>
    </div> : <div className="client-inquiry-empty standalone"><MessageCircle/><strong>No conversations yet</strong><span>Start a conversation from the professional directory.</span><Link href="/pros">Browse verified professionals <ArrowRight/></Link></div>}
  </section>
}
