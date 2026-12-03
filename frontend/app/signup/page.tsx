import { LoginPage } from '@/components/platform-pages'

export const metadata = { title: 'Create an account | Jengopro', description: 'Create your Jengopro account.' }

export default function Page() {
  return <LoginPage initialMode="signup" />
}
