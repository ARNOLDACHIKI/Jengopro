'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

export type AuthUser = {
  id: string
  fullName: string
  email: string
  role: 'client' | 'contractor' | 'admin'
  createdAt: string
}

type AuthContextValue = {
  user: AuthUser | null
  error: string
  isLoading: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/auth/me', { cache: 'no-store' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not check your account session.')
      setUser(result.user ?? null)
      setError('')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not check your account session.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const signOut = useCallback(async () => {
    if (user?.role === 'contractor') {
      try {
        const presenceResponse = await fetch('/api/community/presence', { method: 'DELETE' })
        if (!presenceResponse.ok) throw new Error('Could not clear contractor presence.')
      } catch (presenceError) {
        console.error('Could not clear contractor presence before sign out:', presenceError)
      }
    }
    const response = await fetch('/api/auth/logout', { method: 'POST' })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Could not sign out.')
    setUser(null)
    setError('')
  }, [user?.role])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (user?.role !== 'contractor') return
    let active = true
    const heartbeat = async () => {
      try {
        const response = await fetch('/api/community/presence', { method: 'POST' })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Could not update professional presence.')
      } catch (presenceError) {
        if (active) console.error('Could not update professional presence:', presenceError)
      }
    }
    void heartbeat()
    const timer = window.setInterval(() => void heartbeat(), 60_000)
    window.addEventListener('focus', heartbeat)
    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('focus', heartbeat)
    }
  }, [user?.id, user?.role])

  return <AuthContext.Provider value={{ user, error, isLoading, refresh, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider.')
  return context
}
