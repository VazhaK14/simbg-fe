import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
    { path: '/sekolah', name: 'sekolah', component: () => import('@/views/SekolahListView.vue') },
    {
      path: '/sekolah/create',
      name: 'sekolah-tambah',
      component: () => import('@/views/SekolahFormView.vue'),
    },
    {
      path: '/sekolah/:id/update',
      name: 'sekolah-ubah',
      component: () => import('@/views/SekolahFormView.vue'),
    },
    { path: '/sekolah/:id', name: 'sekolah-detail', component: () => import('@/views/SekolahDetailView.vue') },
    { path: '/rombel', name: 'rombel', component: () => import('@/views/RombelListView.vue') },
    {
      path: '/rombel/create',
      name: 'rombel-tambah',
      component: () => import('@/views/RombelFormView.vue'),
    },
    {
      path: '/rombel/:id/update',
      name: 'rombel-ubah',
      component: () => import('@/views/RombelFormView.vue'),
    },
    { path: '/rombel/:id', name: 'rombel-detail', component: () => import('@/views/RombelDetailView.vue') },
    { path: '/penerima', name: 'penerima', component: () => import('@/views/PenerimaListView.vue') },
    {
      path: '/penerima/create',
      name: 'penerima-tambah',
      component: () => import('@/views/PenerimaFormView.vue'),
    },
    {
      path: '/penerima/antrian-verifikasi',
      name: 'penerima-antrian',
      component: () => import('@/views/AntrianVerifikasiView.vue'),
    },
    {
      path: '/penerima/statistik',
      name: 'penerima-statistik',
      component: () => import('@/views/StatistikView.vue'),
    },
    {
      path: '/penerima/:id/update',
      name: 'penerima-ubah',
      component: () => import('@/views/PenerimaFormView.vue'),
    },
    {
      path: '/penerima/:id/verifikasi',
      name: 'penerima-verifikasi',
      meta: { aksi: 'verifikasi' },
      component: () => import('@/views/PenerimaAksiView.vue'),
    },
    {
      path: '/penerima/:id/tolak',
      name: 'penerima-tolak',
      meta: { aksi: 'tolak' },
      component: () => import('@/views/PenerimaAksiView.vue'),
    },
    {
      path: '/penerima/:id/nonaktifkan',
      name: 'penerima-nonaktifkan',
      meta: { aksi: 'nonaktifkan' },
      component: () => import('@/views/PenerimaAksiView.vue'),
    },
    {
      path: '/penerima/:id/tinjau-ulang',
      name: 'penerima-tinjau-ulang',
      meta: { aksi: 'tinjau-ulang' },
      component: () => import('@/views/PenerimaAksiView.vue'),
    },
    { path: '/penerima/:id', name: 'penerima-detail', component: () => import('@/views/PenerimaDetailView.vue') },
    {
      path: '/:semua(.*)*',
      name: 'tidak-ditemukan',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
