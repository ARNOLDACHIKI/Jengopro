'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AccountLayout } from '@/components/account-pages'
import { ProfessionalAssignmentsWorkspace } from '@/components/project-workspace'

type ProfessionalData = {
  user: {
    fullName: string
    email: string
    isVerified: boolean
  }
  profile: {
    occupation: string
    area: string
    bio: string
    username: string
    specialties: string[]
    rateLabel: string
    visibility: string
  }
  verification: {
    status: string
    message: string | null
    adminNote: string | null
    createdAt: string
  } | null
  inquiries: {
    id: string
    subject: string
    projectType: string | null
    location: string | null
    status: string
    clientName: string
    lastMessage: string | null
    lastMessageAt: string | null
    unreadCount: number
  }[]
}

export function ProfessionalDashboard() {
  const [data, setData] = useState<ProfessionalData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    fetch('/api/contractor', {
      credentials: 'same-origin',
      cache: 'no-store',
    })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) {
          throw new Error(result.error || 'Unable to load your professional dashboard.')
        }
        return result as ProfessionalData
      })
      .then((result) => {
        if (active) setData(result)
      })
      .catch((reason) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : 'Unable to load your dashboard.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const verificationLabel = data?.user.isVerified
    ? 'Verified professional'
    : data?.verification?.status === 'pending'
      ? 'Verification under review'
      : data?.verification?.status === 'rejected'
        ? 'Verification requires attention'
        : 'Not yet verified'

  return (
    <AccountLayout
      eyebrow="PROFESSIONAL WORKSPACE"
      title="Your professional dashboard"
      description="Manage your profile, verification and client inquiries."
    >
      {loading && <p role="status">Loading your professional workspace…</p>}
      {error && <p role="alert">{error}</p>}

      {data && (
        <>
          <div className="dashboard-stats">
            <article>
              <span className="stat-icon"><strong>✓</strong></span>
              <strong>{data.user.isVerified ? 'Verified' : 'Pending'}</strong>
              <span>Verification status</span>
            </article>
            <article>
              <span className="stat-icon"><strong>↗</strong></span>
              <strong>{data.inquiries.length}</strong>
              <span>Client inquiries</span>
            </article>
            <article>
              <span className="stat-icon"><strong>●</strong></span>
              <strong>{data.inquiries.filter((item) => item.status === 'open').length}</strong>
              <span>Open inquiries</span>
            </article>
            <article>
              <span className="stat-icon"><strong>✉</strong></span>
              <strong>{data.inquiries.reduce((total, item) => total + Number(item.unreadCount || 0), 0)}</strong>
              <span>Unread messages</span>
            </article>
          </div>

          <section className="account-card">
            <div className="account-card-heading">
              <div>
                <span className="eyebrow">YOUR PROFESSIONAL PROFILE</span>
                <h3>{data.user.fullName}</h3>
              </div>
              <Link className="quiet-action" href="/profile">Edit profile</Link>
            </div>
            <p>{[data.profile.occupation, data.profile.area].filter(Boolean).join(' · ') || 'Add your occupation and service area to your profile.'}</p>
            <p>{verificationLabel}</p>
            {data.profile.specialties.length > 0 && (
              <p>Specialties: {data.profile.specialties.join(', ')}</p>
            )}
            {data.profile.rateLabel && <p>Rate: {data.profile.rateLabel}</p>}
            {!data.user.isVerified && (
              <p>Your profile is not yet eligible for verified-client inquiries. Complete verification to become eligible.</p>
            )}
          </section>

          <ProfessionalAssignmentsWorkspace />

          <section className="account-card">
            <div className="account-card-heading">
              <div>
                <span className="eyebrow">CLIENT COMMUNICATION</span>
                <h3>Recent inquiries</h3>
              </div>
              <span>{data.inquiries.length} total</span>
            </div>

            {data.inquiries.length === 0 ? (
              <p>You do not have any client inquiries yet. Keep your professional profile complete and up to date.</p>
            ) : (
              <div className="checklist-items">
                {data.inquiries.map((inquiry) => (
                  <article className="activity-row" key={inquiry.id}>
                    <span className="activity-dot" />
                    <div>
                      <strong>{inquiry.subject}</strong>
                      <p>
                        {inquiry.clientName}
                        {inquiry.projectType ? ` · ${inquiry.projectType}` : ''}
                        {inquiry.location ? ` · ${inquiry.location}` : ''}
                      </p>
                      {inquiry.lastMessage && <p>{inquiry.lastMessage}</p>}
                      <small>
                        {inquiry.status === 'open' ? 'Open' : 'Closed'}
                        {Number(inquiry.unreadCount) > 0 ? ` · ${inquiry.unreadCount} unread` : ''}
                      </small>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </AccountLayout>
  )
}
