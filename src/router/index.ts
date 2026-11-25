import {
  createRouter,
  createWebHistory,
  type RouteLocationNormalized,
  type RouteLocationNormalizedLoaded,
} from 'vue-router'
import { env } from '@/lib/env'
import { perannyaSalahSatu, sudahLogin, useSesi } from '@/modules/profile/session'
import {
  halamanAwal,
  ROLE_ANTRIAN_PENERIMA,
  ROLE_HOME,
  ROLE_KELOLA_PENERIMA,
  ROLE_KELOLA_ROMBEL,
  ROLE_KELOLA_SEKOLAH,
  ROLE_LAPOR_INSIDEN,
  ROLE_LIHAT_INSIDEN,
  ROLE_LIHAT_PENERIMA,
  ROLE_LIHAT_ROMBEL,
  ROLE_LIHAT_SEKOLAH,
  ROLE_STATISTIK_INSIDEN,
  ROLE_VERIFIKASI_PENERIMA,
} from '@/modules/mbg2/utils/akses'
import type { FormRouteProps } from '@/modules/mbg2/types/routes'

const getEditFormProps = (route: RouteLocationNormalized): FormRouteProps => ({
  mode: 'ubah',
  id: String(route.params.id),
})

function getInitialSelection(query: unknown): string | undefined {
  return typeof query === 'string' ? query : undefined
}

const router = createRouter({
  history: createWebHistory(env.appBasePath),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/modules/mbg2/views/HomeView.vue'),
      meta: { pageTitle: 'Home', roles: ROLE_HOME },
    },
    {
      path: '/sekolah',
      name: 'sekolah',
      component: () => import('@/modules/mbg2/views/SekolahListView.vue'),
      meta: { pageTitle: 'Sekolah Mitra', roles: ROLE_LIHAT_SEKOLAH },
    },
    {
      path: '/sekolah/create',
      name: 'sekolah-tambah',
      component: () => import('@/modules/mbg2/views/SekolahFormView.vue'),
      props: { mode: 'tambah' } satisfies FormRouteProps,
      meta: { pageTitle: 'Tambah Sekolah', roles: ROLE_KELOLA_SEKOLAH },
    },
    {
      path: '/sekolah/:id/update',
      name: 'sekolah-ubah',
      component: () => import('@/modules/mbg2/views/SekolahFormView.vue'),
      props: getEditFormProps,
      meta: { pageTitle: 'Ubah Sekolah', roles: ROLE_KELOLA_SEKOLAH },
    },
    {
      path: '/sekolah/:id',
      name: 'sekolah-detail',
      component: () => import('@/modules/mbg2/views/SekolahDetailView.vue'),
      props: true,
      meta: { pageTitle: 'Detail Sekolah', roles: ROLE_LIHAT_SEKOLAH },
    },
    {
      path: '/rombel',
      name: 'rombel',
      component: () => import('@/modules/mbg2/views/RombelListView.vue'),
      meta: { pageTitle: 'Rombongan Belajar', roles: ROLE_LIHAT_ROMBEL },
    },
    {
      path: '/rombel/create',
      name: 'rombel-tambah',
      component: () => import('@/modules/mbg2/views/RombelFormView.vue'),
      props: (route) => ({
        mode: 'tambah',
        sekolahIdAwal: getInitialSelection(route.query.sekolahId),
      }),
      meta: { pageTitle: 'Tambah Rombel', roles: ROLE_KELOLA_ROMBEL, remountOnQuery: 'sekolahId' },
    },
    {
      path: '/rombel/:id/update',
      name: 'rombel-ubah',
      component: () => import('@/modules/mbg2/views/RombelFormView.vue'),
      props: getEditFormProps,
      meta: { pageTitle: 'Ubah Rombel', roles: ROLE_KELOLA_ROMBEL },
    },
    {
      path: '/rombel/:id',
      name: 'rombel-detail',
      component: () => import('@/modules/mbg2/views/RombelDetailView.vue'),
      props: true,
      meta: { pageTitle: 'Detail Rombel', roles: ROLE_LIHAT_ROMBEL },
    },
    {
      path: '/penerima',
      name: 'penerima',
      component: () => import('@/modules/mbg2/views/PenerimaListView.vue'),
      meta: { pageTitle: 'Penerima Manfaat', roles: ROLE_LIHAT_PENERIMA },
    },
    {
      path: '/penerima/create',
      name: 'penerima-tambah',
      component: () => import('@/modules/mbg2/views/PenerimaFormView.vue'),
      props: (route) => ({
        mode: 'tambah',
        rombelIdAwal: getInitialSelection(route.query.rombelId),
      }),
      meta: {
        pageTitle: 'Tambah Penerima',
        roles: ROLE_KELOLA_PENERIMA,
        remountOnQuery: 'rombelId',
      },
    },
    {
      path: '/penerima/antrian-verifikasi',
      name: 'penerima-antrian',
      component: () => import('@/modules/mbg2/views/AntrianVerifikasiView.vue'),
      meta: { pageTitle: 'Antrian Verifikasi', roles: ROLE_ANTRIAN_PENERIMA },
    },
    {
      path: '/penerima/statistik',
      name: 'penerima-statistik',
      component: () => import('@/modules/mbg2/views/StatistikView.vue'),
      meta: { pageTitle: 'Statistik Penerima', roles: ROLE_ANTRIAN_PENERIMA },
    },
    {
      path: '/penerima/:id/update',
      name: 'penerima-ubah',
      component: () => import('@/modules/mbg2/views/PenerimaFormView.vue'),
      props: getEditFormProps,
      meta: { pageTitle: 'Ubah Penerima', roles: ROLE_KELOLA_PENERIMA },
    },
    {
      path: '/penerima/:id/verifikasi',
      name: 'penerima-verifikasi',
      component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
      props: (route) => ({ id: String(route.params.id), aksi: 'verifikasi' }),
      meta: { pageTitle: 'Verifikasi Penerima', roles: ROLE_VERIFIKASI_PENERIMA },
    },
    {
      path: '/penerima/:id/tolak',
      name: 'penerima-tolak',
      component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
      props: (route) => ({ id: String(route.params.id), aksi: 'tolak' }),
      meta: { pageTitle: 'Tolak Penerima', roles: ROLE_KELOLA_PENERIMA },
    },
    {
      path: '/penerima/:id/nonaktifkan',
      name: 'penerima-nonaktifkan',
      component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
      props: (route) => ({ id: String(route.params.id), aksi: 'nonaktifkan' }),
      meta: { pageTitle: 'Nonaktifkan Penerima', roles: ROLE_KELOLA_PENERIMA },
    },
    {
      path: '/penerima/:id/tinjau-ulang',
      name: 'penerima-tinjau-ulang',
      component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
      props: (route) => ({ id: String(route.params.id), aksi: 'tinjau-ulang' }),
      meta: { pageTitle: 'Tinjau Ulang Penerima', roles: ROLE_KELOLA_PENERIMA },
    },
    {
      path: '/penerima/:id',
      name: 'penerima-detail',
      component: () => import('@/modules/mbg2/views/PenerimaDetailView.vue'),
      props: true,
      meta: { pageTitle: 'Detail Penerima', roles: ROLE_LIHAT_PENERIMA },
    },
    {
      path: '/insiden',
      name: 'insiden',
      component: () => import('@/modules/mbg2/views/InsidenListView.vue'),
      meta: { pageTitle: 'Laporan Insiden', roles: ROLE_LIHAT_INSIDEN },
    },
    {
      path: '/insiden/create',
      name: 'insiden-lapor',
      component: () => import('@/modules/mbg2/views/InsidenFormView.vue'),
      meta: { pageTitle: 'Lapor Insiden', roles: ROLE_LAPOR_INSIDEN },
    },
    {
      path: '/insiden/statistik',
      name: 'insiden-statistik',
      component: () => import('@/modules/mbg2/views/InsidenStatistikView.vue'),
      meta: { pageTitle: 'Statistik Insiden', roles: ROLE_STATISTIK_INSIDEN },
    },
    {
      path: '/insiden/:id',
      name: 'insiden-detail',
      component: () => import('@/modules/mbg2/views/InsidenDetailView.vue'),
      props: true,
      meta: { pageTitle: 'Detail Insiden', roles: ROLE_LIHAT_INSIDEN },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/modules/profile/views/LoginView.vue'),
      meta: { pageTitle: 'Masuk', guestOnly: true },
    },
    {
      path: '/profil',
      name: 'profil',
      component: () => import('@/modules/profile/views/ProfilView.vue'),
      meta: { pageTitle: 'Profil Saya', requiresAuth: true },
    },
    {
      path: '/akun',
      name: 'akun',
      component: () => import('@/modules/profile/views/AkunListView.vue'),
      meta: { pageTitle: 'Akun Pengguna', roles: ['ADMIN'] },
    },
    {
      path: '/akun/:id',
      name: 'akun-detail',
      component: () => import('@/modules/profile/views/AkunDetailView.vue'),
      props: true,
      meta: { pageTitle: 'Detail Akun', roles: ['ADMIN'] },
    },
    {
      path: '/403',
      name: 'dilarang',
      component: () => import('@/modules/profile/views/ForbiddenView.vue'),
      meta: { pageTitle: 'Akses Ditolak' },
    },
    {
      path: '/ds',
      name: 'design-system',
      component: () => import('@/views/DesignSystemView.vue'),
      meta: { pageTitle: 'Design System' },
    },
    {
      path: '/:semua(.*)*',
      name: 'tidak-ditemukan',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { pageTitle: 'Halaman Tidak Ditemukan' },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  if (to.meta.guestOnly && sudahLogin()) return '/'
  if (to.meta.requiresAuth || to.meta.roles) {
    if (!sudahLogin()) return { name: 'login', query: { redirect: to.fullPath } }
    if (to.meta.roles && !perannyaSalahSatu(to.meta.roles)) {
      return to.name === 'home' ? halamanAwal(useSesi().pengguna.value?.role) : '/403'
    }
  }
  return true
})

router.afterEach((route, _from, failure) => {
  if (!failure) document.title = route.meta.pageTitle ? `${route.meta.pageTitle} | SIMBG` : 'SIMBG'
})

export function getPageKey(route: RouteLocationNormalizedLoaded): string {
  const query = route.meta.remountOnQuery
  const pilihan = query ? route.query[query] : undefined
  return typeof pilihan === 'string' ? `${route.path}?${encodeURIComponent(pilihan)}` : route.path
}

export default router
