import type { Metadata } from 'next'
import { MyStoriesPage } from '@/components/my-stories-page'

export const metadata: Metadata = { title: 'My Stories | Jengopro', description: 'Draft and manage your construction stories for the Jengopro community.' }

export default function Page() {
  return <MyStoriesPage />
}
