import { redirect } from 'next/navigation'

export default async function Page({ searchParams }: { searchParams: Promise<{ ask?: string | string[] }> }) {
  const { ask } = await searchParams
  redirect(typeof ask === 'string' ? '/?create=1' : '/')
}
