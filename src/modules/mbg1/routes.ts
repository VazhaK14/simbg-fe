import type { RouteRecordRaw } from 'vue-router'
import {
  ROLE_HOME, ROLE_LIHAT_KELOMPOK, ROLE_LIHAT_BAHAN, ROLE_DETAIL_BAHAN, ROLE_KELOLA_BAHAN,
  ROLE_LIHAT_RESEP, ROLE_KELOLA_RESEP, ROLE_LIHAT_MENU, ROLE_KELOLA_MENU,
  ROLE_STATISTIK, ROLE_ATUR_SEKOLAH, ROLE_REVIEW_MENU,
} from './utils/akses'

export const mbg1Routes: RouteRecordRaw[] = [
  { path: '', name: 'mbg1-home', component: () => import('./views/HomeView.vue'), meta: { pageTitle: 'Beranda', roles: ROLE_HOME } },
  { path: 'kelompok-sasaran', name: 'mbg1-kelompok-sasaran', component: () => import('./views/KelompokSasaranView.vue'), meta: { pageTitle: 'Kelompok Sasaran', roles: ROLE_LIHAT_KELOMPOK } },
  { path: 'bahan-baku', name: 'mbg1-bahan-baku', component: () => import('./views/BahanBakuListView.vue'), meta: { pageTitle: 'Bahan Baku', roles: ROLE_LIHAT_BAHAN } },
  { path: 'bahan-baku/create', name: 'mbg1-bahan-baku-tambah', component: () => import('./views/BahanBakuFormView.vue'), props: { mode: 'tambah' }, meta: { pageTitle: 'Tambah Bahan Baku', roles: ROLE_KELOLA_BAHAN } },
  { path: 'bahan-baku/:id/update', name: 'mbg1-bahan-baku-ubah', component: () => import('./views/BahanBakuFormView.vue'), props: route => ({ mode: 'ubah', id: String(route.params.id) }), meta: { pageTitle: 'Ubah Bahan Baku', roles: ROLE_KELOLA_BAHAN } },
  { path: 'bahan-baku/:id', name: 'mbg1-bahan-baku-detail', component: () => import('./views/BahanBakuDetailView.vue'), props: true, meta: { pageTitle: 'Detail Bahan Baku', roles: ROLE_DETAIL_BAHAN } },
  { path: 'resep', name: 'mbg1-resep', component: () => import('./views/ResepListView.vue'), meta: { pageTitle: 'Resep', roles: ROLE_LIHAT_RESEP } },
  { path: 'resep/create', name: 'mbg1-resep-tambah', component: () => import('./views/ResepFormView.vue'), props: { mode: 'tambah' }, meta: { pageTitle: 'Tambah Resep', roles: ROLE_KELOLA_RESEP } },
  { path: 'resep/:id/update', name: 'mbg1-resep-ubah', component: () => import('./views/ResepFormView.vue'), props: route => ({ mode: 'ubah', id: String(route.params.id) }), meta: { pageTitle: 'Ubah Resep', roles: ROLE_KELOLA_RESEP } },
  { path: 'resep/:id/bahan', name: 'mbg1-resep-bahan', component: () => import('./views/ResepFormView.vue'), props: route => ({ mode: 'bahan', id: String(route.params.id) }), meta: { pageTitle: 'Ubah Bahan Resep', roles: ROLE_KELOLA_RESEP } },
  { path: 'resep/:id', name: 'mbg1-resep-detail', component: () => import('./views/ResepDetailView.vue'), props: true, meta: { pageTitle: 'Detail Resep', roles: ROLE_LIHAT_RESEP } },
  { path: 'menu-siklus', name: 'mbg1-menu-siklus', component: () => import('./views/MenuSiklusListView.vue'), meta: { pageTitle: 'Menu Siklus', roles: ROLE_LIHAT_MENU } },
  { path: 'menu-siklus/create', name: 'mbg1-menu-siklus-tambah', component: () => import('./views/MenuSiklusFormView.vue'), props: { mode: 'tambah' }, meta: { pageTitle: 'Tambah Menu Siklus', roles: ROLE_KELOLA_MENU } },
  { path: 'menu-siklus/:id/ajukan', name: 'mbg1-menu-ajukan', component: () => import('./views/MenuSiklusAjukanView.vue'), props: true, meta: { pageTitle: 'Ajukan Menu Siklus', roles: ROLE_KELOLA_MENU } },
  { path: 'menu-siklus/:id/review', name: 'mbg1-menu-review', component: () => import('./views/MenuSiklusReview.vue'), props: true, meta: { pageTitle: 'Tinjau Menu Siklus', roles: ROLE_REVIEW_MENU } },
  { path: 'menu-siklus/:id/sekolah', name: 'mbg1-menu-sekolah', component: () => import('./views/MenuSiklusSekolah.vue'), props: true, meta: { pageTitle: 'Atur Sekolah Tujuan', roles: ROLE_ATUR_SEKOLAH } },
  { path: 'menu-siklus/:id', name: 'mbg1-menu-siklus-detail', component: () => import('./views/MenuSiklusDetailView.vue'), props: true, meta: { pageTitle: 'Detail Menu Siklus', roles: ROLE_LIHAT_MENU } },
  { path: 'statistik', name: 'mbg1-statistik', component: () => import('./views/StatistikView.vue'), meta: { pageTitle: 'Statistika Menu dan Biaya', roles: ROLE_STATISTIK } },
]
export default mbg1Routes