import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import AppNavbar from '../AppNavbar.vue'
import { ruteMbg3 } from '@/modules/mbg3/routes'

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>home</div>' } },
      { path: '/login', component: { template: '<div>login</div>' } },
      ...ruteMbg3,
    ],
  })
}

describe('AppNavbar role navigation', () => {
  afterEach(() => sessionStorage.clear())

  it('limits Operator Sekolah to their relevant links and logout clears session', async () => {
    sessionStorage.setItem('simbg_token', 'operator-token')
    sessionStorage.setItem('simbg_user', JSON.stringify({
      nama: 'Nadia', role: 'OPERATOR_SEKOLAH', roleLabel: 'Operator Sekolah',
    }))
    const router = createTestRouter()
    await router.push('/mbg3')
    const wrapper = mount(AppNavbar, { global: { plugins: [router] } })

    const links = wrapper.findAll('nav a').map((link) => link.text())
    expect(links).toEqual(['Beranda', 'Pengiriman Saya', 'Konfirmasi Penerimaan'])
    expect(wrapper.text()).toContain('Nadia · Operator Sekolah')

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(sessionStorage.getItem('simbg_token')).toBeNull()
    expect(sessionStorage.getItem('simbg_user')).toBeNull()
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it('filters administrative navigation by the signed-in role', async () => {
    sessionStorage.setItem('simbg_token', 'kitchen-token')
    sessionStorage.setItem('simbg_user', JSON.stringify({ nama: 'Petugas', role: 'PETUGAS_SPPG' }))
    const router = createTestRouter()
    await router.push('/mbg3')
    const wrapper = mount(AppNavbar, { global: { plugins: [router] } })
    const links = wrapper.findAll('nav a').map((link) => link.text())

    expect(links).toContain('Jadwal')
    expect(links).toContain('Pengiriman')
    expect(links).not.toContain('Statistik')
    expect(links).not.toContain('Audit Trail')
  })
})
