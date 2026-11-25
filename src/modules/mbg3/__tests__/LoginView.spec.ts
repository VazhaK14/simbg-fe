import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import { login } from '../api'
import { ApiError } from '@/shared/api/http'

vi.mock('../api', () => ({ login: vi.fn() }))

const user = {
  token: 'jwt-signed',
  tokenType: 'Bearer',
  id: 'USR0001',
  username: 'emir',
  nama: 'Emir',
  role: 'PETUGAS_SPPG',
  roleLabel: 'Petugas SPPG',
}

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/login', component: LoginView },
      { path: '/mbg3', component: { template: '<div>home</div>' } },
      { path: '/', component: { template: '<div>root</div>' } },
    ],
  })
}

describe('LoginView', () => {
  beforeEach(() => {
    sessionStorage.clear()
    vi.mocked(login).mockReset()
  })

  afterEach(() => sessionStorage.clear())

  it('shows required username and password fields', async () => {
    const router = createTestRouter()
    await router.push('/login')
    const wrapper = mount(LoginView, { global: { plugins: [router] } })

    expect(wrapper.find('input#username').exists()).toBe(true)
    expect(wrapper.find('input#password').attributes('type')).toBe('password')
    expect(wrapper.find('input#username').attributes('required')).toBeDefined()
    expect(wrapper.find('input#password').attributes('required')).toBeDefined()
  })

  it('shows the backend error and keeps the login form visible', async () => {
    vi.mocked(login).mockRejectedValue(new ApiError('Username atau password salah', 401))
    const router = createTestRouter()
    await router.push('/login')
    const wrapper = mount(LoginView, { global: { plugins: [router] } })
    await wrapper.find('#username').setValue('emir')
    await wrapper.find('#password').setValue('wrong')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.get('[role="alert"]').text()).toContain('Username atau password salah')
    expect(wrapper.find('form').exists()).toBe(true)
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it('stores token and identity then follows the redirect query', async () => {
    vi.mocked(login).mockResolvedValue(user)
    const router = createTestRouter()
    await router.push('/login?redirect=/mbg3')
    const wrapper = mount(LoginView, { global: { plugins: [router] } })
    await wrapper.find('#username').setValue('emir')
    await wrapper.find('#password').setValue('secret')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(login).toHaveBeenCalledWith('emir', 'secret')
    expect(sessionStorage.getItem('simbg_token')).toBe('jwt-signed')
    expect(JSON.parse(sessionStorage.getItem('simbg_user') ?? '{}')).toEqual(user)
    expect(router.currentRoute.value.path).toBe('/mbg3')
  })

  it('uses root as the default destination when redirect is absent', async () => {
    vi.mocked(login).mockResolvedValue(user)
    const router = createTestRouter()
    await router.push('/login')
    const wrapper = mount(LoginView, { global: { plugins: [router] } })
    await wrapper.find('#username').setValue('emir')
    await wrapper.find('#password').setValue('secret')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/')
  })

  it('rejects external redirect targets', async () => {
    vi.mocked(login).mockResolvedValue(user)
    const router = createTestRouter()
    await router.push('/login?redirect=//example.org')
    const wrapper = mount(LoginView, { global: { plugins: [router] } })
    await wrapper.find('#username').setValue('emir')
    await wrapper.find('#password').setValue('secret')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/')
  })
})
