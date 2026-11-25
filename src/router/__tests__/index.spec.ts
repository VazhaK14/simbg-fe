import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import router from '@/router'

describe('router access guards', () => {
  beforeEach(async () => {
    sessionStorage.clear()
    await router.push('/')
  })

  afterEach(() => sessionStorage.clear())

  it('sends anonymous users to login and remembers the requested page', async () => {
    await router.push('/mbg3/pengiriman')

    expect(router.currentRoute.value.path).toBe('/login')
    expect(router.currentRoute.value.query.redirect).toBe('/mbg3/pengiriman')
  })

  it('sends an authenticated user without the required role to 403', async () => {
    sessionStorage.setItem('simbg_token', 'operator-token')
    sessionStorage.setItem('simbg_user', JSON.stringify({ role: 'OPERATOR_SEKOLAH' }))

    await router.push('/mbg3/dapur')

    expect(router.currentRoute.value.path).toBe('/403')
  })

  it('lets an authorized role visit a protected MBG3 route', async () => {
    sessionStorage.setItem('simbg_token', 'admin-token')
    sessionStorage.setItem('simbg_user', JSON.stringify({ role: 'ADMIN' }))

    await router.push('/mbg3/dapur')

    expect(router.currentRoute.value.path).toBe('/mbg3/dapur')
  })

  it('returns a logged-in user from login to a safe redirect destination', async () => {
    sessionStorage.setItem('simbg_token', 'petugas-token')
    sessionStorage.setItem('simbg_user', JSON.stringify({ role: 'PETUGAS_SPPG' }))

    await router.push('/login?redirect=/mbg3/jadwal')

    expect(router.currentRoute.value.path).toBe('/mbg3/jadwal')
  })

  it('does not follow an external login redirect', async () => {
    sessionStorage.setItem('simbg_token', 'petugas-token')
    sessionStorage.setItem('simbg_user', JSON.stringify({ role: 'PETUGAS_SPPG' }))

    await router.push('/login?redirect=//example.org')

    expect(router.currentRoute.value.path).toBe('/mbg3')
  })
})
