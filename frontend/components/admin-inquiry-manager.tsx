'use client'

import { useCallback, useEffect, useState } from 'react'

type Inquiry = {
  id: string
  subject: string
  projectType: string | null
  location: string | null
  status: 'open' | 'closed'
  createdAt: string
  updatedAt: string
  clientName: string
  clientEmail: string
  contractorName: string
  contractorEmail: string
  lastMessage: string | null
  lastMessageAt: string | null
}

type InquiryCounts = {
  total: number
  open: number
  closed: number
}

type InquiryResponse = {
  error?: string
  inquiries?: Inquiry[]
  counts?: InquiryCounts
}

export function AdminInquiryManager() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [counts, setCounts] = useState<InquiryCounts>({
    total: 0,
    open: 0,
    closed: 0,
  })
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const loadInquiries = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        `/api/admin/inquiries?status=${filter}`,
        {
          credentials: 'same-origin',
          cache: 'no-store',
        },
      )

      const result = await response.json() as InquiryResponse

      if (!response.ok) {
        throw new Error(result.error || 'Unable to load inquiries.')
      }

      setInquiries(Array.isArray(result.inquiries) ? result.inquiries : [])
      setCounts(result.counts || { total: 0, open: 0, closed: 0 })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load inquiries.')
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    void loadInquiries()
  }, [loadInquiries])

  const updateStatus = async (inquiry: Inquiry) => {
    const nextStatus = inquiry.status === 'open' ? 'closed' : 'open'

    setSavingId(inquiry.id)
    setError('')

    try {
      const response = await fetch(`/api/admin/inquiries/${inquiry.id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })

      const result = await response.json() as {
        error?: string
      }

      if (!response.ok) {
        throw new Error(result.error || 'Unable to update this inquiry.')
      }

      await loadInquiries()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update inquiry.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <section className="admin-panel admin-inquiry-manager">
      <div className="panel-heading admin-inquiry-heading">
        <div>
          <h2>Client and professional inquiries</h2>
          <p>Review project inquiries and manage their status.</p>
        </div>
        <button type="button" onClick={() => void loadInquiries()}>
          Refresh
        </button>
      </div>

      <div className="admin-inquiry-counts">
        <article>
          <span>Total inquiries</span>
          <strong>{counts.total}</strong>
        </article>
        <article>
          <span>Open inquiries</span>
          <strong>{counts.open}</strong>
        </article>
        <article>
          <span>Closed inquiries</span>
          <strong>{counts.closed}</strong>
        </article>
      </div>

      <div className="admin-inquiry-toolbar">
        <div className="admin-inquiry-filters" aria-label="Filter inquiries">
          {(['all', 'open', 'closed'] as const).map((value) => (
            <button
              type="button"
              key={value}
              className={filter === value ? 'active' : ''}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {value === 'all'
                ? 'All inquiries'
                : value === 'open'
                  ? 'Open'
                  : 'Closed'}
            </button>
          ))}
        </div>
        <span>{inquiries.length} displayed</span>
      </div>

      {error && (
        <p className="admin-inquiry-error" role="alert">{error}</p>
      )}

      <div className="verification-table-wrap">
        <table className="verification-table admin-inquiry-table">
          <thead>
            <tr>
              <th>INQUIRY</th>
              <th>CLIENT</th>
              <th>PROFESSIONAL</th>
              <th>LAST MESSAGE</th>
              <th>STATUS</th>
              <th>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>Loading inquiries...</td>
              </tr>
            ) : inquiries.length === 0 ? (
              <tr>
                <td colSpan={6}>No inquiries found for this filter.</td>
              </tr>
            ) : inquiries.map((inquiry) => (
              <tr key={inquiry.id}>
                <td>
                  <div className="admin-inquiry-primary">
                    <strong>{inquiry.subject}</strong>
                    <small>
                      {inquiry.projectType || 'General project'}
                      {inquiry.location ? ` · ${inquiry.location}` : ''}
                    </small>
                    <small>
                      Created {new Date(inquiry.createdAt).toLocaleDateString()}
                    </small>
                  </div>
                </td>
                <td>
                  <div className="admin-inquiry-primary">
                    <strong>{inquiry.clientName}</strong>
                    <small>{inquiry.clientEmail}</small>
                  </div>
                </td>
                <td>
                  <div className="admin-inquiry-primary">
                    <strong>{inquiry.contractorName}</strong>
                    <small>{inquiry.contractorEmail}</small>
                  </div>
                </td>
                <td>
                  <div className="admin-inquiry-message">
                    {inquiry.lastMessage || 'No messages yet.'}
                    {inquiry.lastMessageAt && (
                      <small>
                        {new Date(inquiry.lastMessageAt).toLocaleString()}
                      </small>
                    )}
                  </div>
                </td>
                <td>
                  <span className={`review-status ${
                    inquiry.status === 'closed' ? 'status-followup' : ''
                  }`}>
                    <i />
                    {inquiry.status === 'open' ? 'Open' : 'Closed'}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="admin-inquiry-action"
                    disabled={savingId === inquiry.id}
                    onClick={() => void updateStatus(inquiry)}
                  >
                    {savingId === inquiry.id
                      ? 'Saving...'
                      : inquiry.status === 'open'
                        ? 'Close'
                        : 'Reopen'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
