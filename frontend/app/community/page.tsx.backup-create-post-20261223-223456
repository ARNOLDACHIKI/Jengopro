import { redirect } from 'next/navigation'

export default async function Page({ searchParams }: { searchParams: Promise<{ ask?: string | string[] }> }) {
  const { ask } = await searchParams
  redirect(typeof ask === 'string' ? '/login?next=%2F%3Fcreate%3D1' : '/')
}
