import { AuthLoginPage } from '@/components/auth-login-page'

export const metadata = { title: 'Create account | Jengopro', description: 'Create your Jengopro account.' }

export default function Page() {
  return <AuthLoginPage initialMode="signup" />
}
