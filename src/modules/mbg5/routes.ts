import type { RouteRecordRaw } from 'vue-router'
import { roleKelolaAnggaran, roleKelolaKlaim, roleRingkasan } from './module'

export default [
  {
    path: '',
    name: 'mbg5-home',
    component: () => import('./views/HomeView.vue'),
    meta: { pageTitle: 'Beranda Anggaran', roles: roleRingkasan },
  },
  {
    path: 'sekolah',
    name: 'mbg5-sekolah',
    component: () => import('./views/SekolahListView.vue'),
    meta: { pageTitle: 'Sekolah', roles: roleRingkasan },
  },
  {
    path: 'anggaran',
    name: 'mbg5-anggaran',
    component: () => import('./views/AnggaranListView.vue'),
    meta: { pageTitle: 'Daftar Anggaran', roles: roleKelolaAnggaran },
  },
  {
    path: 'anggaran/tambah',
    name: 'mbg5-anggaran-tambah',
    component: () => import('./views/AnggaranFormView.vue'),
    meta: { pageTitle: 'Tambah Anggaran', roles: roleKelolaAnggaran },
  },
  {
    path: 'anggaran/:anggaranId',
    name: 'mbg5-anggaran-detail',
    component: () => import('./views/AnggaranDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Anggaran', roles: roleKelolaAnggaran },
  },
  {
    path: 'anggaran/:anggaranId/komponen',
    name: 'mbg5-komponen',
    component: () => import('./views/KomponenListView.vue'),
    props: true,
    meta: { pageTitle: 'Komponen Anggaran', roles: roleKelolaAnggaran },
  },
  {
    path: 'anggaran/:anggaranId/komponen/tambah',
    name: 'mbg5-komponen-tambah',
    component: () => import('./views/KomponenFormView.vue'),
    props: true,
    meta: { pageTitle: 'Tambah Komponen', roles: roleKelolaAnggaran },
  },
  {
    path: 'anggaran/:anggaranId/komponen/:komponenId',
    name: 'mbg5-komponen-detail',
    component: () => import('./views/KomponenDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Komponen', roles: roleKelolaAnggaran },
  },
  {
    path: 'klaim',
    name: 'mbg5-klaim',
    component: () => import('./views/KlaimListView.vue'),
    meta: { pageTitle: 'Daftar Klaim', roles: roleRingkasan },
  },
  {
    path: 'klaim/tambah',
    name: 'mbg5-klaim-tambah',
    component: () => import('./views/KlaimFormView.vue'),
    meta: { pageTitle: 'Buat Klaim', roles: roleKelolaKlaim },
  },
  {
    path: 'klaim/:claimId',
    name: 'mbg5-klaim-detail',
    component: () => import('./views/KlaimDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Klaim', roles: roleRingkasan },
  },
  {
    path: 'klaim/:claimId/item/tambah',
    name: 'mbg5-klaim-item-tambah',
    component: () => import('./views/ItemKlaimFormView.vue'),
    props: true,
    meta: { pageTitle: 'Tambah Item Klaim', roles: roleKelolaKlaim },
  },
  {
    path: 'klaim/:claimId/item/:itemId/ubah',
    name: 'mbg5-klaim-item-ubah',
    component: () => import('./views/ItemKlaimFormView.vue'),
    props: true,
    meta: { pageTitle: 'Ubah Item Klaim', roles: roleKelolaKlaim },
  },
  {
    path: 'anggaran/:anggaranId/komponen/:komponenId/ubah',
    name: 'mbg5-komponen-ubah',
    component: () => import('./views/KomponenFormView.vue'),
    props: true,
    meta: { pageTitle: 'Ubah Komponen', roles: roleKelolaAnggaran },
  },
] satisfies RouteRecordRaw[]
