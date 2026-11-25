import type { RouteRecordRaw } from 'vue-router'

export const ruteMbg3: RouteRecordRaw[] = [
  { path: '/mbg3', name: 'mbg3-home', component: () => import('./views/HomeView.vue'), meta: { roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'] } },
  { path: '/mbg3/dapur', name: 'mbg3-dapur', component: () => import('./views/DapurView.vue'), meta: { roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: '/mbg3/sekolah', name: 'mbg3-sekolah', component: () => import('./views/SekolahView.vue'), meta: { roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: '/mbg3/jadwal', name: 'mbg3-jadwal', component: () => import('./views/JadwalView.vue'), meta: { roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: '/mbg3/jadwal/:id/alokasi', name: 'mbg3-alokasi', component: () => import('./views/AlokasiView.vue'), meta: { roles: ['PETUGAS_SPPG'] } },
  { path: '/mbg3/pengiriman', name: 'mbg3-pengiriman', component: () => import('./views/PengirimanView.vue'), meta: { roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'] } },
  { path: '/mbg3/pengiriman/antrian', name: 'mbg3-pengiriman-antrian', component: () => import('./views/PengirimanView.vue'), meta: { roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: '/mbg3/laporan', name: 'mbg3-laporan', component: () => import('./views/LaporanView.vue'), meta: { roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] } },
  { path: '/mbg3/statistik', name: 'mbg3-statistik', component: () => import('./views/StatistikView.vue'), meta: { roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] } },
  { path: '/mbg3/riwayat', name: 'mbg3-riwayat', component: () => import('./views/RiwayatView.vue'), meta: { roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] } },
]
