import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { env } from '@/lib/env'
import { getErrorMessage } from '@/lib/errorHandler'
import { moduleCatalog } from '@/modules/catalog'
import { mbg2Routes } from '@/modules/mbg2/routes'
import { loginDestination } from '@/shared/auth/redirect'
import { onSessionExpired, restoreSession } from '@/shared/auth/session'

const unavailable = () => import('@/views/UnavailableView.vue')
let sessionFailure = ''

const routesByModule = import.meta.glob<RouteRecordRaw[]>('../modules/*/routes.ts', {
  eager: true,
  import: 'default',
})

const moduleRoutes: RouteRecordRaw[] = moduleCatalog.map((module) => ({
  path: `/${module.id}`,
  component: () => import('@/layouts/ModuleLayout.vue'),
  props: { module },
  meta: { pageTitle: module.name, requiresAuth: true },
  children: routesByModule[`../modules/${module.id}/routes.ts`] ?? [
    {
      path: '',
      name: `${module.id}-home`,
      component: () => import('@/views/ModuleOverviewView.vue'),
      props: { module },
    },
  ],
}))

const mbg2Redirects: RouteRecordRaw[] = mbg2Routes
  .filter(({ path }) => path)
  .map(({ path }) => ({
    path: `/${path}`,
    redirect: (to) => ({ path: `/mbg2${to.path}`, query: to.query, hash: to.hash }),
  }))

const router = createRouter({
  history: createWebHistory(env.appBasePath),
  routes: [
    {
      path: '/',
      component: () => import('@/layouts/PublicLayout.vue'),
      children: [
        { path: '', name: 'home', component: () => import('@/views/LandingView.vue') },
        {
          path: 'login',
          name: 'login',
          component: () => import('@/views/LoginView.vue'),
          meta: { pageTitle: 'Masuk' },
        },
        {
          path: '403',
          name: 'forbidden',
          component: unavailable,
          props: {
            title: '403 — Akses ditolak',
            description: 'Peranmu tidak memiliki akses ke halaman ini.',
          },
          meta: { pageTitle: 'Akses ditolak' },
        },
        {
          path: 'layanan-tidak-tersedia',
          name: 'session-unavailable',
          component: unavailable,
          props: (to) => ({
            title: 'Layanan Profile sedang tidak tersedia',
            description: sessionFailure || 'Sesi belum dapat diperiksa.',
            actionTo: loginDestination(to.query.redirect),
            actionLabel: 'Coba lagi',
            replace: true,
          }),
          meta: { pageTitle: 'Layanan tidak tersedia' },
        },
        {
          path: 'profil',
          name: 'profil',
          component: () => import('@/modules/profile/views/ProfilView.vue'),
          meta: { pageTitle: 'Profil Saya', requiresAuth: true },
        },
        {
          path: 'akun',
          name: 'akun',
          component: () => import('@/modules/profile/views/AkunListView.vue'),
          meta: { pageTitle: 'Akun Pengguna', roles: ['ADMIN'] },
        },
        {
          path: 'akun/:id',
          name: 'akun-detail',
          component: () => import('@/modules/profile/views/AkunDetailView.vue'),
          props: true,
          meta: { pageTitle: 'Detail Akun', roles: ['ADMIN'] },
        },
        {
          path: 'ds',
          name: 'design-system',
          component: () => import('@/views/DesignSystemView.vue'),
          meta: { pageTitle: 'Design System' },
        },
        {
          path: ':semua(.*)*',
          name: 'tidak-ditemukan',
          component: () => import('@/views/NotFoundView.vue'),
          meta: { pageTitle: 'Halaman Tidak Ditemukan' },
        },
      ],
    },
    ...moduleRoutes,
    ...mbg2Redirects,
  ],
  scrollBehavior: (to, _from, saved) => {
    if (saved) return saved
    const target = to.hash && document.getElementById(to.hash.slice(1))
    return target ? { el: target, top: 88 } : { top: 0 }
  },
})

router.beforeEach(async (to) => {
  const isLoginPage = to.name === 'login'
  if (!isLoginPage && !to.meta.roles && !to.meta.requiresAuth) return
  const hadStoredSession = Boolean(sessionStorage.getItem('simbg.session'))
  try {
    const user = await restoreSession()
    if (isLoginPage) return user ? { name: 'home', replace: true } : undefined
    if (!user) return { name: 'login', query: { redirect: to.fullPath, ...(hadStoredSession ? { expired: '1' } : {}) } }
    if (to.meta.roles && !to.meta.roles.includes(user.role)) return { name: 'forbidden' }
  } catch (error) {
    if (isLoginPage) return
    sessionFailure = getErrorMessage(error)
    return { name: 'session-unavailable', query: { redirect: to.fullPath } }
  }
})

onSessionExpired(() => {
  const route = router.currentRoute.value
  if (route.meta.roles) void router.replace({ name: 'login', query: { redirect: route.fullPath, expired: '1' } })
})

router.afterEach((route, _from, failure) => {
  if (!failure) document.title = route.meta.pageTitle ? `${route.meta.pageTitle} | SIMBG` : 'SIMBG'
})

export default router
