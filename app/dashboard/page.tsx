import type { Metadata } from 'next'
import { DashboardPage } from '@/components/account-pages'

export const metadata: Metadata = { title: 'My Dashboard | Jengopro', description: 'Track your construction project, quotes and next steps.' }

export default function Page() {
  return <DashboardPage />
}
