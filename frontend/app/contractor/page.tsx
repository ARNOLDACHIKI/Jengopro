import type { Metadata } from 'next'
import { ContractorDashboard } from '@/components/contractor-dashboard'

export const metadata: Metadata = {
  title: 'Contractor Workspace | Jengopro',
  description: 'Manage client inquiries, conversations, and professional verification.',
}

export default function Page() {
  return <ContractorDashboard />
}
