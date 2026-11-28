import type { Component } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import {
  mbg4Features,
  pemasokWriteRoles,
  pemakaianWriteRoles,
  penerimaanWriteRoles,
  pesananWriteRoles,
  stockWriteRoles,
  type Mbg4Feature,
} from './module'

const pages: Partial<Record<Mbg4Feature, () => Promise<{ default: Component }>>> = {
  home: () => import('./views/HomeView.vue'),
  dapur: () => import('./views/DapurView.vue'),
  bahan: () => import('./views/BahanBakuView.vue'),
  pemasok: () => import('./views/PemasokView.vue'),
  pesanan: () => import('./views/PesananView.vue'),
  penerimaan: () => import('./views/PenerimaanView.vue'),
  persediaan: () => import('./views/PersediaanView.vue'),
  mutasi: () => import('./views/MutasiView.vue'),
  masaSimpan: () => import('./views/MasaSimpanView.vue'),
  pemakaian: () => import('./views/PemakaianView.vue'),
}
const unavailable = () => import('@/views/UnavailableView.vue')

export const mbg4Routes: RouteRecordRaw[] = (Object.keys(mbg4Features) as Mbg4Feature[]).map(
  (feature) => {
    const { path, label, roles } = mbg4Features[feature]
    const page = pages[feature]
    return {
      path,
      name: `mbg4-${feature}`,
      component: page ?? unavailable,
      props: page
        ? undefined
        : {
            title: label,
            description: 'Fitur ini sedang disiapkan.',
          },
      meta: {
        pageTitle: feature === 'masaSimpan' ? 'Prioritas Masa Simpan' : label,
        roles,
        preserveFiltersOnAccountSwitch: feature === 'pemasok' || feature === 'penerimaan',
      },
    }
  },
)

const pesananForm = () => import('./views/PesananFormView.vue')
const pemasokForm = () => import('./views/PemasokFormView.vue')

mbg4Routes.push(
  {
    path: 'pesanan/tambah',
    name: 'mbg4-pesanan-tambah',
    component: pesananForm,
    meta: { pageTitle: 'Tambah Pesanan Pembelian', roles: pesananWriteRoles },
  },
  {
    path: 'pesanan/:id/ubah',
    name: 'mbg4-pesanan-ubah',
    component: pesananForm,
    props: true,
    meta: { pageTitle: 'Ubah Pesanan Pembelian', roles: pesananWriteRoles },
  },
  {
    path: 'pesanan/:id',
    name: 'mbg4-pesanan-detail',
    component: () => import('./views/PesananDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Pesanan Pembelian', roles: mbg4Features.pesanan.roles },
  },
  {
    path: 'pemasok/tambah',
    name: 'mbg4-pemasok-tambah',
    component: pemasokForm,
    meta: { pageTitle: 'Tambah Pemasok', roles: pemasokWriteRoles },
  },
  {
    path: 'pemasok/:id',
    name: 'mbg4-pemasok-detail',
    component: () => import('./views/PemasokDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Pemasok', roles: mbg4Features.pemasok.roles },
  },
  {
    path: 'pemasok/:id/ubah',
    name: 'mbg4-pemasok-ubah',
    component: pemasokForm,
    props: true,
    meta: { pageTitle: 'Ubah Pemasok', roles: pemasokWriteRoles },
  },
  {
    path: 'penerimaan/catat',
    name: 'mbg4-penerimaan-catat',
    component: () => import('./views/CatatPenerimaanView.vue'),
    meta: { pageTitle: 'Catat Penerimaan Barang', roles: penerimaanWriteRoles },
  },
  {
    path: 'penerimaan/:id',
    name: 'mbg4-penerimaan-detail',
    component: () => import('./views/PenerimaanDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Penerimaan Barang', roles: mbg4Features.penerimaan.roles },
  },
  {
    path: 'mutasi/penyesuaian',
    name: 'mbg4-mutasi-penyesuaian',
    component: () => import('./views/PenyesuaianStokView.vue'),
    meta: { pageTitle: 'Penyesuaian Stok', roles: stockWriteRoles },
  },
  {
    path: 'persediaan/batch/:id/keluarkan',
    name: 'mbg4-batch-keluarkan',
    component: () => import('./views/KeluarkanStokView.vue'),
    props: true,
    meta: { pageTitle: 'Keluarkan Stok Kedaluwarsa', roles: stockWriteRoles },
  },
  {
    path: 'pemakaian/catat',
    name: 'mbg4-pemakaian-catat',
    component: () => import('./views/CatatPemakaianView.vue'),
    meta: { pageTitle: 'Catat Pemakaian Bahan', roles: pemakaianWriteRoles },
  },
  {
    path: 'pemakaian/:id',
    name: 'mbg4-pemakaian-detail',
    component: () => import('./views/PemakaianDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Pemakaian Bahan', roles: mbg4Features.pemakaian.roles },
  },
  {
    path: 'persediaan/:dapurId/:bahanId',
    name: 'mbg4-persediaan-detail',
    component: () => import('./views/PersediaanDetailView.vue'),
    props: true,
    meta: { pageTitle: 'Detail Persediaan', roles: mbg4Features.persediaan.roles },
  },
)

export default mbg4Routes
