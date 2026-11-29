import type { RouteRecordRaw } from 'vue-router'
import { restoreSession } from '@/shared/auth/session'
import {
  roleKelolaAnggaran,
  roleKelolaDenda,
  roleKelolaKlaim,
  roleLihatDenda,
  roleRingkasan,
} from './module'

export default [
  {
    path: '',
    name: 'mbg5-home',
    component: () => import('./views/HomeView.vue'),
    meta: { pageTitle: 'Beranda Anggaran', roles: [...roleRingkasan, 'OPERATOR_SEKOLAH'] },
    async beforeEnter() {
      if ((await restoreSession())?.role === 'OPERATOR_SEKOLAH') return { name: 'mbg5-denda' }
    },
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
  {
    path: 'invoice',
    name: 'mbg5-invoice',
    component: () => import('./views/InvoiceListView.vue'),
    meta: { pageTitle: 'Daftar Invoice', roles: roleRingkasan },
  },
  {
    path: 'invoice/terbitkan',
    name: 'mbg5-invoice-terbitkan',
    component: () => import('./views/InvoiceFormView.vue'),
    meta: { pageTitle: 'Terbitkan Invoice', roles: roleKelolaAnggaran },
  },
  {
    path: 'invoice/:invoiceNumber',
    name: 'mbg5-invoice-detail',
    component: () => import('./views/InvoiceDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Invoice', roles: roleRingkasan },
  },
  {
    path: 'statistik',
    name: 'mbg5-statistik',
    component: () => import('./views/StatistikInvoiceView.vue'),
    meta: { pageTitle: 'Statistik Klaim dan Invoice', roles: roleKelolaAnggaran },
  },
  {
    path: 'denda',
    name: 'mbg5-denda',
    component: () => import('./views/DendaListView.vue'),
    meta: { pageTitle: 'Daftar Denda Insiden', roles: roleLihatDenda },
  },
  {
    path: 'denda/:dendaId',
    name: 'mbg5-denda-detail',
    component: () => import('./views/DendaDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Denda Insiden', roles: roleLihatDenda },
  },
  {
    path: 'denda/laporan',
    name: 'mbg5-laporan-insiden',
    component: () => import('./views/LaporanInsidenListView.vue'),
    meta: { pageTitle: 'Daftar Laporan Insiden', roles: roleLihatDenda },
  },
  {
    path: 'denda/laporan/:laporanId/tetapkan',
    name: 'mbg5-denda-tetapkan',
    component: () => import('./views/DendaFormView.vue'),
    props: true,
    meta: { pageTitle: 'Tetapkan Denda Insiden', roles: roleKelolaDenda },
  },
] satisfies RouteRecordRaw[]
