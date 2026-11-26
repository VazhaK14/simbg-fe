import { readonly, shallowRef } from 'vue'
import { z } from 'zod'
import { env } from '@/lib/env'
import { ApiError } from '@/lib/errorHandler'
import { buatHttp } from '@/shared/api/http'

const storageKey = 'simbg.session'
const userSchema = z.object({
  id: z.string(),
  nama: z.string(),
  role: z.string(),
  username: z.string().optional(),
  roleLabel: z.string().optional(),
})
const loginSchema = userSchema.extend({ token: z.string().min(1) })
export type User = z.infer<typeof userSchema>

const user = shallowRef<User>()
export const sessionUser = readonly(user)

const request = buatHttp(env.PROFILE_BASE_URL)
let accessToken: string | undefined
let expirationTimer: ReturnType<typeof setTimeout> | undefined
let pendingRestore: Promise<User | undefined> | undefined
let onExpired: (() => void) | undefined

function expiresAt(token: string) {
  try {
    const payload = token.split('.')[1]
    if (!payload) return 0
    const { exp } = z
      .object({ exp: z.number().finite() })
      .parse(JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))))
    return exp * 1000
  } catch {
    return 0
  }
}

export function clearSession() {
  clearTimeout(expirationTimer)
  sessionStorage.removeItem(storageKey)
  accessToken = undefined
  user.value = undefined
}

export function expireSession(token: string) {
  if (accessToken !== token) return
  clearSession()
  onExpired?.()
}

export function onSessionExpired(handler: () => void) {
  onExpired = handler
}

function scheduleExpiration(token: string) {
  clearTimeout(expirationTimer)
  const remaining = expiresAt(token) - Date.now()
  if (remaining <= 0) {
    expireSession(token)
    return
  }
  expirationTimer = setTimeout(() => scheduleExpiration(token), Math.min(remaining, 2_147_483_647))
}

export function currentToken() {
  if (accessToken && expiresAt(accessToken) <= Date.now()) expireSession(accessToken)
  return accessToken
}

export function startSession(token: string, profile: User) {
  sessionStorage.setItem(storageKey, token)
  accessToken = token
  user.value = profile
  scheduleExpiration(token)
}

export function renameUser(nama: string) {
  if (user.value) user.value = { ...user.value, nama }
}

export async function signIn(username: string, password: string) {
  const { token, ...profile } = await request({
    path: '/auth/login',
    method: 'POST',
    body: { username, password },
    schema: loginSchema,
  })
  if (expiresAt(token) <= Date.now()) throw new ApiError('Sesi sudah kedaluwarsa.', 401)

  startSession(token, profile)
}

export async function restoreSession() {
  if (user.value) {
    currentToken()
    return user.value
  }
  if (pendingRestore) return pendingRestore
  const storedToken = sessionStorage.getItem(storageKey)
  if (!storedToken) return
  if (expiresAt(storedToken) <= Date.now()) {
    clearSession()
    return
  }

  accessToken = storedToken
  scheduleExpiration(storedToken)
  pendingRestore = request({
    path: '/auth/me',
    token: storedToken,
    schema: userSchema,
  })
    .then((profile) => {
      if (currentToken() === storedToken) user.value = profile
      return user.value
    })
    .catch((error: unknown) => {
      if (accessToken !== storedToken) return user.value
      if (error instanceof ApiError && error.status === 401) {
        clearSession()
        return undefined
      }
      throw error
    })
    .finally(() => {
      pendingRestore = undefined
    })

  return pendingRestore
}
