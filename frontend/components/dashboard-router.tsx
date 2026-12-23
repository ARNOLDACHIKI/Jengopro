'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { DashboardPage } from '@/components/account-pages'
import { ProfessionalDashboard } from '@/components/professional-dashboard'

export function DashboardRouter() {
  const router = useRouter()
  const [role, setRole] = useState<'client' | 'contractor' | null>(null)

  useEffect(() => {
    let active = true

    getCurrentUser()
      .then((user) => {
        if (!active) return

        if (!user) {
          router.replace('/login?next=%2Fdashboard')
          return
        }

        if (user.role === 'admin') {
          router.replace('/admin')
          return
        }

        setRole(user.role)
      })
      .catch(() => {
        if (active) router.replace('/login?next=%2Fdashboard')
      })

    return () => {
      active = false
    }
  }, [router])

  if (!role) {
    return (
      <main className="site-shell">
        <section className="account-page">
          <p role="status">Loading your dashboard…</p>
        </section>
      </main>
    )
  }

  return role === 'contractor' ? <ProfessionalDashboard /> : <DashboardPage />
}
