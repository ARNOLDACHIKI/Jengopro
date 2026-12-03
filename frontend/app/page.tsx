import { CommunityFeed } from '@/components/community-feed'

export const metadata = { title: 'Home | Jengopro', description: 'Discover discussions, resources and stories for people who build.' }

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams
  return <CommunityFeed initialQuery={typeof q === 'string' ? q : ''} />
}
