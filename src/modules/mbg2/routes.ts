import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'
import type { FormRouteProps } from '@/modules/mbg2/types/routes'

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
    meta: { pageTitle: 'Beranda' },
  },
  {
    path: 'sekolah',
    name: 'sekolah',
    component: () => import('@/modules/mbg2/views/SekolahListView.vue'),
    meta: { pageTitle: 'Sekolah Mitra' },
  },
  {
    path: 'sekolah/create',
    name: 'sekolah-tambah',
    component: () => import('@/modules/mbg2/views/SekolahFormView.vue'),
    props: { mode: 'tambah' } satisfies FormRouteProps,
    meta: { pageTitle: 'Tambah Sekolah' },
  },
  {
    path: 'sekolah/:id/update',
    name: 'sekolah-ubah',
    component: () => import('@/modules/mbg2/views/SekolahFormView.vue'),
    props: getEditFormProps,
    meta: { pageTitle: 'Ubah Sekolah' },
  },
  {
    path: 'sekolah/:id',
    name: 'sekolah-detail',
    component: () => import('@/modules/mbg2/views/SekolahDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Sekolah' },
  },
  {
    path: 'rombel',
    name: 'rombel',
    component: () => import('@/modules/mbg2/views/RombelListView.vue'),
    meta: { pageTitle: 'Rombongan Belajar' },
  },
  {
    path: 'rombel/create',
    name: 'rombel-tambah',
    component: () => import('@/modules/mbg2/views/RombelFormView.vue'),
    props: (route) => ({
      mode: 'tambah',
      sekolahIdAwal: getInitialSelection(route.query.sekolahId),
    }),
    meta: { pageTitle: 'Tambah Rombel', remountOnQuery: 'sekolahId' },
  },
  {
    path: 'rombel/:id/update',
    name: 'rombel-ubah',
    component: () => import('@/modules/mbg2/views/RombelFormView.vue'),
    props: getEditFormProps,
    meta: { pageTitle: 'Ubah Rombel' },
  },
  {
    path: 'rombel/:id',
    name: 'rombel-detail',
    component: () => import('@/modules/mbg2/views/RombelDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Rombel' },
  },
  {
    path: 'penerima',
    name: 'penerima',
    component: () => import('@/modules/mbg2/views/PenerimaListView.vue'),
    meta: { pageTitle: 'Penerima Manfaat' },
  },
  {
    path: 'penerima/create',
    name: 'penerima-tambah',
    component: () => import('@/modules/mbg2/views/PenerimaFormView.vue'),
    props: (route) => ({
      mode: 'tambah',
      rombelIdAwal: getInitialSelection(route.query.rombelId),
    }),
    meta: { pageTitle: 'Tambah Penerima', remountOnQuery: 'rombelId' },
  },
  {
    path: 'penerima/antrian-verifikasi',
    name: 'penerima-antrian',
    component: () => import('@/modules/mbg2/views/AntrianVerifikasiView.vue'),
    meta: { pageTitle: 'Antrian Verifikasi' },
  },
  {
    path: 'penerima/statistik',
    name: 'penerima-statistik',
    component: () => import('@/modules/mbg2/views/StatistikView.vue'),
    meta: { pageTitle: 'Statistik Penerima' },
  },
  {
    path: 'penerima/:id/update',
    name: 'penerima-ubah',
    component: () => import('@/modules/mbg2/views/PenerimaFormView.vue'),
    props: getEditFormProps,
    meta: { pageTitle: 'Ubah Penerima' },
  },
  {
    path: 'penerima/:id/verifikasi',
    name: 'penerima-verifikasi',
    component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    props: (route) => ({ id: String(route.params.id), aksi: 'verifikasi' }),
    meta: { pageTitle: 'Verifikasi Penerima' },
  },
  {
    path: 'penerima/:id/tolak',
    name: 'penerima-tolak',
    component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    props: (route) => ({ id: String(route.params.id), aksi: 'tolak' }),
    meta: { pageTitle: 'Tolak Penerima' },
  },
  {
    path: 'penerima/:id/nonaktifkan',
    name: 'penerima-nonaktifkan',
    component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    props: (route) => ({ id: String(route.params.id), aksi: 'nonaktifkan' }),
    meta: { pageTitle: 'Nonaktifkan Penerima' },
  },
  {
    path: 'penerima/:id/tinjau-ulang',
    name: 'penerima-tinjau-ulang',
    component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    props: (route) => ({ id: String(route.params.id), aksi: 'tinjau-ulang' }),
    meta: { pageTitle: 'Tinjau Ulang Penerima' },
  },
  {
    path: 'penerima/:id',
    name: 'penerima-detail',
    component: () => import('@/modules/mbg2/views/PenerimaDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Penerima' },
  },
]

export default mbg2Routes
