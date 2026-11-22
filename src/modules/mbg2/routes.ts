import type { RouteRecordRaw } from 'vue-router'

export const ruteMbg2: RouteRecordRaw[] = [
    { path: '/', name: 'home', component: () => import('@/modules/mbg2/views/HomeView.vue') },
    { path: '/sekolah', name: 'sekolah', component: () => import('@/modules/mbg2/views/SekolahListView.vue') },
    {
        path: '/sekolah/create',
        name: 'sekolah-tambah',
        component: () => import('@/modules/mbg2/views/SekolahFormView.vue'),
    },
    {
        path: '/sekolah/:id/update',
        name: 'sekolah-ubah',
        component: () => import('@/modules/mbg2/views/SekolahFormView.vue'),
    },
    { path: '/sekolah/:id', name: 'sekolah-detail', component: () => import('@/modules/mbg2/views/SekolahDetailView.vue') },
    { path: '/rombel', name: 'rombel', component: () => import('@/modules/mbg2/views/RombelListView.vue') },
    {
        path: '/rombel/create',
        name: 'rombel-tambah',
        component: () => import('@/modules/mbg2/views/RombelFormView.vue'),
    },
    {
        path: '/rombel/:id/update',
        name: 'rombel-ubah',
        component: () => import('@/modules/mbg2/views/RombelFormView.vue'),
    },
    { path: '/rombel/:id', name: 'rombel-detail', component: () => import('@/modules/mbg2/views/RombelDetailView.vue') },
    { path: '/penerima', name: 'penerima', component: () => import('@/modules/mbg2/views/PenerimaListView.vue') },
    {
        path: '/penerima/create',
        name: 'penerima-tambah',
        component: () => import('@/modules/mbg2/views/PenerimaFormView.vue'),
    },
    {
        path: '/penerima/antrian-verifikasi',
        name: 'penerima-antrian',
        component: () => import('@/modules/mbg2/views/AntrianVerifikasiView.vue'),
    },
    {
        path: '/penerima/statistik',
        name: 'penerima-statistik',
        component: () => import('@/modules/mbg2/views/StatistikView.vue'),
    },
    {
        path: '/penerima/:id/update',
        name: 'penerima-ubah',
        component: () => import('@/modules/mbg2/views/PenerimaFormView.vue'),
    },
    {
        path: '/penerima/:id/verifikasi',
        name: 'penerima-verifikasi',
        meta: { aksi: 'verifikasi' },
        component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    },
    {
        path: '/penerima/:id/tolak',
        name: 'penerima-tolak',
        meta: { aksi: 'tolak' },
        component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    },
    {
        path: '/penerima/:id/nonaktifkan',
        name: 'penerima-nonaktifkan',
        meta: { aksi: 'nonaktifkan' },
        component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    },
    {
        path: '/penerima/:id/tinjau-ulang',
        name: 'penerima-tinjau-ulang',
        meta: { aksi: 'tinjau-ulang' },
        component: () => import('@/modules/mbg2/views/PenerimaAksiView.vue'),
    },
    { path: '/penerima/:id', name: 'penerima-detail', component: () => import('@/modules/mbg2/views/PenerimaDetailView.vue') }
]