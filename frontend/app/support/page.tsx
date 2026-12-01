import type { Metadata } from 'next'
import { SupportPage } from '@/components/support-page'

export const metadata: Metadata = {
  title: 'Jengopro Support | We’re here to help',
  description: 'Contact the Jengopro support team by phone, email, or send us a message about your account or project.',
}

export default function Page() {
  return <SupportPage />
}
