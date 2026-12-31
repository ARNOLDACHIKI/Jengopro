import type { Metadata } from 'next'
import { JengoConnectPage } from '@/components/platform-pages'

export const metadata: Metadata = {
  title: 'JengoConnect | Jengopro',
  description: 'Discover construction professionals, contractors, manufacturers, products and services with JengoConnect.',
}

export default function Page() {
  return <JengoConnectPage />
}
