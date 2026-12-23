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


export async function getCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch('/api/auth/me', {
    credentials: 'same-origin',
    cache: 'no-store',
  })

  let result: unknown
  try {
    result = await response.json()
  } catch {
    throw new Error('The authentication service returned an unreadable response.')
  }

  if (!response.ok) {
    throw new Error('Unable to check the current account.')
  }

  if (!result || typeof result !== 'object' || !('user' in result)) {
    throw new Error('The authentication service returned invalid account data.')
  }

  if (result.user === null) return null

  if (!isAuthUser(result.user)) {
    throw new Error('The authentication service returned an invalid user.')
  }

  return result.user
}

export async function signOut(): Promise<void> {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'same-origin',
  })

  if (!response.ok) {
    throw new Error('Unable to sign out. Please try again.')
  }
}

export function signIn(email: string, password: string): Promise<AuthResponse> {
  return postAuth('/api/auth/login', { email, password })
}

export function signUp(fullName: string, email: string, password: string, accountType: 'client' | 'professional', occupation: string): Promise<AuthResponse> {
  return postAuth('/api/auth/register', { fullName, email, password, accountType, occupation })
}

export type UserProfile = {
  username: string
  occupation: string
  area: string
  bio: string
  photo: string | null
}

export type ProfileResponse = {
  user: AuthUser
  profile: UserProfile
}

async function requestProfile(
  method: 'GET' | 'PUT',
  payload?: {
    fullName: string
    username: string
    occupation: string
    area: string
    bio: string
    photo: string | null
  },
): Promise<ProfileResponse> {
  const response = await fetch('/api/auth/profile', {
    method,
    credentials: 'same-origin',
    headers: payload ? { 'Content-Type': 'application/json' } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
  })

  let result: unknown

  try {
    result = await response.json()
  } catch {
    throw new Error('The profile service returned an unreadable response.')
  }

  if (!response.ok) {
    const message =
      result && typeof result === 'object' && 'error' in result &&
      typeof result.error === 'string'
        ? result.error
        : `Profile request failed (${response.status}).`

    throw new Error(message)
  }

  if (
    !result ||
    typeof result !== 'object' ||
    !('user' in result) ||
    !isAuthUser(result.user) ||
    !('profile' in result) ||
    !result.profile ||
    typeof result.profile !== 'object'
  ) {
    throw new Error('The profile service returned invalid profile data.')
  }

  return result as ProfileResponse
}

export function getProfile(): Promise<ProfileResponse> {
  return requestProfile('GET')
}

export function updateProfile(payload: {
  fullName: string
  username: string
  occupation: string
  area: string
  bio: string
  photo: string | null
}): Promise<ProfileResponse> {
  return requestProfile('PUT', payload)
}


export type AccountSettings = {
  recoveryEmail: string
  recoveryEmailVerified: boolean
  notifyProjectActivity: boolean
  notifyCommunityEvents: boolean
  visibility: 'public' | 'private' | null
  profilePublic: boolean
  postsPublic: boolean
  repostsPublic: boolean
  professionalDetailsPublic: boolean
  activityCountsPublic: boolean
  role: AuthUser['role']
}

async function requestAccountSettings(method: 'GET' | 'PUT', payload?: {
  recoveryEmail: string
  notifyProjectActivity: boolean
  notifyCommunityEvents: boolean
  visibility?: 'public' | 'private'
  profilePublic?: boolean
  postsPublic?: boolean
  repostsPublic?: boolean
  professionalDetailsPublic?: boolean
  activityCountsPublic?: boolean
}): Promise<AccountSettings> {
  const response = await fetch('/api/auth/settings', {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: payload ? { 'Content-Type': 'application/json' } : undefined,
    body: payload ? JSON.stringify(payload) : undefined,
  })
  const result = await response.json().catch(() => null) as
    { error?: string; settings?: AccountSettings } | null
  if (!response.ok || !result?.settings)
    throw new Error(result?.error || 'Unable to load or save account settings.')
  return result.settings
}

export function getAccountSettings(): Promise<AccountSettings> {
  return requestAccountSettings('GET')
}

export function updateAccountSettings(payload: {
  recoveryEmail: string
  notifyProjectActivity: boolean
  notifyCommunityEvents: boolean
  visibility?: 'public' | 'private'
  profilePublic?: boolean
  postsPublic?: boolean
  repostsPublic?: boolean
  professionalDetailsPublic?: boolean
  activityCountsPublic?: boolean
}): Promise<AccountSettings> {
  return requestAccountSettings('PUT', payload)
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const response = await fetch('/api/auth/password', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  })
  const result = await response.json().catch(() => null) as { error?: string } | null
  if (!response.ok) throw new Error(result?.error || 'Unable to change your password.')
}
