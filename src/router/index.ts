import { createRouter, createWebHistory } from 'vue-router'
import { modul } from '@/modules'
import type { RouteRecordRaw } from 'vue-router'

const aksesDitolak: RouteRecordRaw = {
  path: '/403',
  name: 'tanpa-akses',
  component: () => import('@/views/ForbiddenView.vue'),
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'mbg3-login', component: () => import('@/modules/mbg3/views/LoginView.vue') },
    aksesDitolak,
    ...modul.flatMap((m) => m.routes),
    {
      path: '/:semua(.*)*',
      name: 'tidak-ditemukan',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const token = sessionStorage.getItem('simbg_token')
  if (to.path === '/login' && token) {
    const requested = typeof to.query.redirect === 'string' ? to.query.redirect : null
    let role = ''
    try { role = (JSON.parse(sessionStorage.getItem('simbg_user') ?? '{}') as { role?: string }).role ?? '' } catch { role = '' }
    const home = ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'].includes(role) ? '/mbg3' : '/'
    return requested && requested.startsWith('/') && !requested.startsWith('//') ? requested : home
  }
  if (to.path.startsWith('/mbg3') && !token) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.path.startsWith('/mbg3') && token) {
    let user: { role?: string } = {}
    try { user = JSON.parse(sessionStorage.getItem('simbg_user') ?? '{}') as { role?: string } } catch { user = {} }
    const roles = to.meta.roles as string[] | undefined
    if (roles && (!user.role || !roles.includes(user.role))) return { path: '/403', replace: true }
  }
})

export default router
