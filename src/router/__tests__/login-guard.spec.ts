import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/shared/auth/session', () => ({
  onSessionExpired: vi.fn<typeof onSessionExpired>(),
  restoreSession: vi.fn<typeof restoreSession>(),
}))

import { type onSessionExpired, restoreSession } from '@/shared/auth/session'
import router from '@/router'

describe('login route guard', () => {
  beforeEach(async () => {
    vi.mocked(restoreSession).mockReset().mockResolvedValue(undefined)
    await router.replace('/')
  })

  it('leaves anonymous users on the login page', async () => {
    await router.push('/login')

    expect(restoreSession).toHaveBeenCalledOnce()
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it('redirects an authenticated user from login to the home page', async () => {
    vi.mocked(restoreSession).mockResolvedValue({
      id: 'USR0001',
      username: 'emir',
      nama: 'Emir Fadhil Basuki',
      role: 'PETUGAS_SPPG',
    })

    await router.push('/login?redirect=/mbg3/jadwal')

    expect(router.currentRoute.value.path).toBe('/')
  })

  it.each(['/mbg1', '/mbg5'])(
    'redirects anonymous users from %s to login and preserves the destination',
    async (path) => {
      await router.push(path)

      expect(router.currentRoute.value.path).toBe('/login')
      expect(router.currentRoute.value.query.redirect).toBe(path)
    },
  )
})
