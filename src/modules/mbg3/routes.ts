import type { RouteRecordRaw } from 'vue-router'

const ruteMbg3: RouteRecordRaw[] = [
  { path: '', name: 'mbg3-home', component: () => import('./views/HomeView.vue'), meta: { pageTitle: 'Beranda', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'] } },
  { path: 'dapur', name: 'mbg3-dapur', component: () => import('./views/DapurView.vue'), meta: { pageTitle: 'Dapur', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: 'sekolah', name: 'mbg3-sekolah', component: () => import('./views/SekolahView.vue'), meta: { pageTitle: 'Sekolah', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: 'jadwal', name: 'mbg3-jadwal', component: () => import('./views/JadwalView.vue'), meta: { pageTitle: 'Jadwal Distribusi', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: 'jadwal/:id/alokasi', name: 'mbg3-alokasi', component: () => import('./views/AlokasiView.vue'), meta: { pageTitle: 'Alokasi', roles: ['PETUGAS_SPPG'] } },
  { path: 'pengiriman', name: 'mbg3-pengiriman', component: () => import('./views/PengirimanView.vue'), meta: { pageTitle: 'Pengiriman', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'] } },
  { path: 'pengiriman/antrian', name: 'mbg3-pengiriman-antrian', component: () => import('./views/PengirimanView.vue'), meta: { pageTitle: 'Antrian Konfirmasi', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: 'laporan', name: 'mbg3-laporan', component: () => import('./views/LaporanView.vue'), meta: { pageTitle: 'Laporan', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] } },
  { path: 'statistik', name: 'mbg3-statistik', component: () => import('./views/StatistikView.vue'), meta: { pageTitle: 'Statistik', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] } },
  { path: 'riwayat', name: 'mbg3-riwayat', component: () => import('./views/RiwayatView.vue'), meta: { pageTitle: 'Audit Trail', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] } },
]

export default ruteMbg3
