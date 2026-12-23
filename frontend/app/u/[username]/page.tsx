import type { Metadata } from 'next'
import { PublicProfilePage } from '@/components/public-profile-page'

export const metadata: Metadata = {
  title: 'Member Profile | JengoPro',
  description: 'View a JengoPro community member profile.',
}

export default function Page() {
  return <PublicProfilePage />
}
