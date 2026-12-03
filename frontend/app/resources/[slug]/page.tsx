import { notFound } from 'next/navigation'
import { ResourcePage } from '@/components/resource-pages'
import { resourceSections } from '@/lib/resources'

export function generateStaticParams() { return resourceSections.map(({ slug }) => ({ slug })) }

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const resource = resourceSections.find((item) => item.slug === slug)
  if (!resource) notFound()
  return <ResourcePage resource={resource}/>
}
