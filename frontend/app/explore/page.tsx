import type { Metadata } from 'next'
import { CommunityFeed } from '@/components/community-feed'

export const metadata: Metadata = { title: 'Explore | Jengopro', description: 'Explore discussions and ideas from the Jengopro community.' }
export const dynamic = 'force-dynamic'

export default function Page() { return <CommunityFeed explore seededAt={Date.now()} /> }
