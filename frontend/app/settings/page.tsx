import type { Metadata } from 'next'
import { SettingsPage } from '@/components/account-pages'

export const metadata: Metadata = { title: 'Account Settings | Jengopro', description: 'Manage your Jengopro account preferences and recovery details.' }

export default function Page() {
  return <SettingsPage />
}
