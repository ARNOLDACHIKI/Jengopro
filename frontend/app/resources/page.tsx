import type { Metadata } from 'next'
import { ResourcePage } from '@/components/resource-pages'

export const metadata: Metadata = { title: 'Resources | Jengopro', description: 'Practical construction resources for every stage of your build.' }

export default function Page() { return <ResourcePage/> }
