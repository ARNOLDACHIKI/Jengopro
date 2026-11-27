import type { Metadata } from 'next'
import { ProfilePage } from '@/components/account-pages'

export const metadata: Metadata = { title: 'My Profile | Jengopro', description: 'Manage your Jengopro community profile.' }

export default function Page() {
  return <ProfilePage />
}
