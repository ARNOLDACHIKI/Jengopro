import type { Metadata } from 'next'
import { BlogPage } from '@/components/blog-page'

export const metadata: Metadata = { title: 'Construction Stories | Jengopro', description: 'Read and share practical construction stories, field notes and guides from the Jengopro community.' }

export default function Page() {
  return <BlogPage />
}
