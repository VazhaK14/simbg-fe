import { computed, readonly, shallowRef } from 'vue'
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
const pendingSignIn = shallowRef<AbortController>()
export const sessionUser = readonly(user)
export const sessionDapurId = computed(() => {
  if (!user.value || !accessToken) return undefined
  return z.object({ dapurId: z.string().min(1) }).safeParse(readTokenPayload(accessToken)).data
    ?.dapurId
})
export const signInPending = computed(() => pendingSignIn.value !== undefined)

const request = buatHttp(env.PROFILE_BASE_URL)
let accessToken: string | undefined
let expirationTimer: ReturnType<typeof setTimeout> | undefined
let pendingRestore: Promise<User | undefined> | undefined
let onExpired: (() => void) | undefined

function readTokenPayload(token: string): unknown {
  try {
    const payload = token.split('.')[1]
    return payload ? JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) : undefined
  } catch {
    return undefined
  }
}

function expiresAt(token: string) {
  const result = z.object({ exp: z.number().finite() }).safeParse(readTokenPayload(token))
  return result.success ? result.data.exp * 1000 : 0
}

function resetSession() {
  clearTimeout(expirationTimer)
  sessionStorage.removeItem(storageKey)
  accessToken = undefined
  user.value = undefined
}

export function clearSession() {
  pendingSignIn.value?.abort()
  resetSession()
}

export function expireSession(token: string) {
  if (accessToken !== token) return
  resetSession()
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
  if (pendingSignIn.value) throw new ApiError('Sedang masuk. Coba lagi sebentar.', 409)
  const controller = new AbortController()
  pendingSignIn.value = controller
  try {
    const { token, ...profile } = await request({
      path: '/auth/login',
      method: 'POST',
      body: { username, password },
      schema: loginSchema,
      signal: controller.signal,
    })
    controller.signal.throwIfAborted()
    if (expiresAt(token) <= Date.now()) throw new ApiError('Sesi sudah kedaluwarsa.', 401)

    sessionStorage.setItem(storageKey, token)
    accessToken = token
    user.value = profile
    scheduleExpiration(token)
    return profile
  } finally {
    pendingSignIn.value = undefined
  }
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
    resetSession()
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
        resetSession()
        return undefined
      }
      throw error
    })
    .finally(() => {
      pendingRestore = undefined
    })

  return pendingRestore
}
