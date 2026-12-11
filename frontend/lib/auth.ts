export type AuthUser = {
  id: string
  fullName: string
  email: string
  role: 'client' | 'contractor' | 'admin'
  isVerified: boolean
  createdAt: string
}

type AuthResponse = {
  user: AuthUser
}

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false
  const user = value as Record<string, unknown>
  return typeof user.id === 'string'
    && typeof user.fullName === 'string'
    && typeof user.email === 'string'
    && (user.role === 'client' || user.role === 'contractor' || user.role === 'admin')
    && typeof user.isVerified === 'boolean'
    && typeof user.createdAt === 'string'
}

async function postAuth(path: string, payload: Record<string, string>): Promise<AuthResponse> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(payload),
  })

  let result: unknown
  try {
    result = await response.json()
  } catch {
    throw new Error('The account service returned an unreadable response. Please try again.')
  }

  if (!response.ok) {
    const message = result && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
      ? result.error
      : `The account request failed (${response.status}). Please try again.`
    throw new Error(message)
  }

  if (!result || typeof result !== 'object' || !('user' in result) || !isAuthUser(result.user)) {
    throw new Error('The account service returned an invalid response. Please try again.')
  }

  return { user: result.user }
}

export function signIn(email: string, password: string): Promise<AuthResponse> {
  return postAuth('/api/auth/login', { email, password })
}

export function signUp(fullName: string, email: string, password: string, role: 'client' | 'contractor', occupation: string): Promise<AuthResponse> {
  return postAuth('/api/auth/register', { fullName, email, password, role, occupation })
}
