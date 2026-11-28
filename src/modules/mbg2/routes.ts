import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'
import type { FormRouteProps } from '@/modules/mbg2/types/routes'
import {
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

const getEditFormProps = (route: RouteLocationNormalized): FormRouteProps => ({
  mode: 'ubah',
  id: String(route.params.id),
})

function getInitialSelection(query: unknown): string | undefined {
  return typeof query === 'string' ? query : undefined
}

export const mbg2Routes: RouteRecordRaw[] = [
  {
    path: '',
    name: 'mbg2-home',
    component: () => import('@/modules/mbg2/views/HomeView.vue'),
    meta: { pageTitle: 'Beranda', roles: ROLE_HOME },
  },
  {
    path: 'sekolah',
    name: 'sekolah',
    component: () => import('@/modules/mbg2/views/SekolahListView.vue'),
    meta: { pageTitle: 'Sekolah Mitra', roles: ROLE_LIHAT_SEKOLAH },
  },
  {
    path: 'sekolah/create',
    name: 'sekolah-tambah',
    component: () => import('@/modules/mbg2/views/SekolahFormView.vue'),
    props: { mode: 'tambah' } satisfies FormRouteProps,
    meta: { pageTitle: 'Tambah Sekolah', roles: ROLE_KELOLA_SEKOLAH },
  },
  {
    path: 'sekolah/:id/update',
    name: 'sekolah-ubah',
    component: () => import('@/modules/mbg2/views/SekolahFormView.vue'),
    props: getEditFormProps,
    meta: { pageTitle: 'Ubah Sekolah', roles: ROLE_KELOLA_SEKOLAH },
  },
  {
    path: 'sekolah/:id',
    name: 'sekolah-detail',
    component: () => import('@/modules/mbg2/views/SekolahDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Sekolah', roles: ROLE_LIHAT_SEKOLAH },
  },
  {
    path: 'rombel',
    name: 'rombel',
    component: () => import('@/modules/mbg2/views/RombelListView.vue'),
    meta: { pageTitle: 'Rombongan Belajar', roles: ROLE_LIHAT_ROMBEL },
  },
  {
    path: 'rombel/create',
    name: 'rombel-tambah',
    component: () => import('@/modules/mbg2/views/RombelFormView.vue'),
    props: (route) => ({
      mode: 'tambah',
      sekolahIdAwal: getInitialSelection(route.query.sekolahId),
    }),
    meta: { pageTitle: 'Tambah Rombel', roles: ROLE_KELOLA_ROMBEL, remountOnQuery: 'sekolahId' },
  },
  {
    path: 'rombel/:id/update',
    name: 'rombel-ubah',
    component: () => import('@/modules/mbg2/views/RombelFormView.vue'),
    props: getEditFormProps,
    meta: { pageTitle: 'Ubah Rombel', roles: ROLE_KELOLA_ROMBEL },
  },
  {
    path: 'rombel/:id',
    name: 'rombel-detail',
    component: () => import('@/modules/mbg2/views/RombelDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Rombel', roles: ROLE_LIHAT_ROMBEL },
  },
  {
    path: 'penerima',
    name: 'penerima',
    component: () => import('@/modules/mbg2/views/PenerimaListView.vue'),
    meta: { pageTitle: 'Penerima Manfaat', roles: ROLE_LIHAT_PENERIMA },
  },
  {
    path: 'penerima/create',
    name: 'penerima-tambah',
    component: () => import('@/modules/mbg2/views/PenerimaFormView.vue'),
    props: (route) => ({
      mode: 'tambah',
      rombelIdAwal: getInitialSelection(route.query.rombelId),
    }),
    meta: { pageTitle: 'Tambah Penerima', roles: ROLE_KELOLA_PENERIMA, remountOnQuery: 'rombelId' },
  },
  {
    path: 'penerima/antrian-verifikasi',
    name: 'penerima-antrian',
    component: () => import('@/modules/mbg2/views/AntrianVerifikasiView.vue'),
    meta: { pageTitle: 'Antrian Verifikasi', roles: ROLE_ANTRIAN_PENERIMA },
  },
  {
    path: 'penerima/statistik',
    name: 'penerima-statistik',
    component: () => import('@/modules/mbg2/views/StatistikView.vue'),
    meta: { pageTitle: 'Statistik Penerima', roles: ROLE_ANTRIAN_PENERIMA },
  },
  {
    path: 'penerima/:id/update',
    name: 'penerima-ubah',
    component: () => import('@/modules/mbg2/views/PenerimaFormView.vue'),
    props: getEditFormProps,
    meta: { pageTitle: 'Ubah Penerima', roles: ROLE_KELOLA_PENERIMA },
  },
  {
    path: 'penerima/:id/verifikasi',
    name: 'penerima-verifikasi',
    component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    props: (route) => ({ id: String(route.params.id), aksi: 'verifikasi' }),
    meta: { pageTitle: 'Verifikasi Penerima', roles: ROLE_VERIFIKASI_PENERIMA },
  },
  {
    path: 'penerima/:id/tolak',
    name: 'penerima-tolak',
    component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    props: (route) => ({ id: String(route.params.id), aksi: 'tolak' }),
    meta: { pageTitle: 'Tolak Penerima', roles: ROLE_KELOLA_PENERIMA },
  },
  {
    path: 'penerima/:id/nonaktifkan',
    name: 'penerima-nonaktifkan',
    component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    props: (route) => ({ id: String(route.params.id), aksi: 'nonaktifkan' }),
    meta: { pageTitle: 'Nonaktifkan Penerima', roles: ROLE_KELOLA_PENERIMA },
  },
  {
    path: 'penerima/:id/tinjau-ulang',
    name: 'penerima-tinjau-ulang',
    component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    props: (route) => ({ id: String(route.params.id), aksi: 'tinjau-ulang' }),
    meta: { pageTitle: 'Tinjau Ulang Penerima', roles: ROLE_KELOLA_PENERIMA },
  },
  {
    path: 'penerima/:id',
    name: 'penerima-detail',
    component: () => import('@/modules/mbg2/views/PenerimaDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Penerima', roles: ROLE_LIHAT_PENERIMA },
  },
  {
    path: 'insiden',
    name: 'insiden',
    component: () => import('@/modules/mbg2/views/InsidenListView.vue'),
    meta: { pageTitle: 'Laporan Insiden', roles: ROLE_LIHAT_INSIDEN },
  },
  {
    path: 'insiden/create',
    name: 'insiden-lapor',
    component: () => import('@/modules/mbg2/views/InsidenFormView.vue'),
    meta: { pageTitle: 'Lapor Insiden', roles: ROLE_LAPOR_INSIDEN },
  },
  {
    path: 'insiden/statistik',
    name: 'insiden-statistik',
    component: () => import('@/modules/mbg2/views/InsidenStatistikView.vue'),
    meta: { pageTitle: 'Statistik Insiden', roles: ROLE_STATISTIK_INSIDEN },
  },
  {
    path: 'insiden/:id',
    name: 'insiden-detail',
    component: () => import('@/modules/mbg2/views/InsidenDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Insiden', roles: ROLE_LIHAT_INSIDEN },
  },
]

export default mbg2Routes
