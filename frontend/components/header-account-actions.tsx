'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'

export function HeaderAccountActions({ showPrimaryAction = true, sessionClassName = 'signin-button' }: { showPrimaryAction?: boolean; sessionClassName?: string }) {
  const { user, isLoading, signOut } = useAuth()
  const [error, setError] = useState('')

  async function handleSignOut() {
    setError('')
    try {
      await signOut()
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : 'Could not sign out. Please try again.')
    }
  }

  if (isLoading && !user) return <span className={sessionClassName} aria-live="polite">Checking account…</span>

  return <>
    {user
      ? <button className={sessionClassName} type="button" onClick={handleSignOut}>Log out</button>
      : <Link className={sessionClassName} href="/login">Log in</Link>}
    {showPrimaryAction && <Link className="button button-dark header-cta" href={user ? '/dashboard' : '/signup'}>
      {user ? 'Dashboard' : 'Get started'} <ArrowUpRight />
    </Link>}
    {error && <span className={showPrimaryAction ? 'auth-action-error' : 'footer-auth-action-error'} role="alert">{error}</span>}
  </>
}
