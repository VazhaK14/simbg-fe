import type { RouteRecordRaw } from 'vue-router'

const ruteMbg3: RouteRecordRaw[] = [
  { path: '', name: 'mbg3-home', component: () => import('./views/HomeView.vue'), meta: { pageTitle: 'Beranda', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'] } },
  { path: 'dapur', name: 'mbg3-dapur', component: () => import('./views/DapurView.vue'), meta: { pageTitle: 'Dapur', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: 'dapur/create', name: 'mbg3-dapur-create', component: () => import('./views/DapurFormView.vue'), meta: { pageTitle: 'Tambah Dapur', roles: ['ADMIN'] } },
  { path: 'dapur/:id/update', name: 'mbg3-dapur-update', component: () => import('./views/DapurFormView.vue'), meta: { pageTitle: 'Ubah Dapur', roles: ['ADMIN'] } },
  { path: 'dapur/:id', name: 'mbg3-dapur-detail', component: () => import('./views/DapurDetailView.vue'), meta: { pageTitle: 'Detail Dapur', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: 'sekolah', name: 'mbg3-sekolah', component: () => import('./views/SekolahView.vue'), meta: { pageTitle: 'Sekolah', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'] } },
  { path: 'sekolah/:id/update', name: 'mbg3-sekolah-update', component: () => import('./views/SekolahFormView.vue'), meta: { pageTitle: 'Ubah Sekolah', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] } },
  { path: 'sekolah/:id', name: 'mbg3-sekolah-detail', component: () => import('./views/SekolahDetailView.vue'), meta: { pageTitle: 'Detail Sekolah', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'] } },
  { path: 'jadwal', name: 'mbg3-jadwal', component: () => import('./views/JadwalView.vue'), meta: { pageTitle: 'Jadwal Distribusi', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: 'jadwal/create', name: 'mbg3-jadwal-create', component: () => import('./views/JadwalFormView.vue'), meta: { pageTitle: 'Tambah Jadwal', roles: ['PETUGAS_SPPG'] } },
  { path: 'jadwal/:id/update', name: 'mbg3-jadwal-update', component: () => import('./views/JadwalFormView.vue'), meta: { pageTitle: 'Ubah Jadwal', roles: ['PETUGAS_SPPG'] } },
  { path: 'jadwal/:id', name: 'mbg3-jadwal-detail', component: () => import('./views/JadwalDetailView.vue'), meta: { pageTitle: 'Detail Jadwal', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: 'jadwal/:id/alokasi', redirect: to => `/mbg3/jadwal/${String(to.params.id)}` },
  { path: 'pengiriman', name: 'mbg3-pengiriman', component: () => import('./views/PengirimanView.vue'), meta: { pageTitle: 'Pengiriman', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'] } },
  { path: 'pengiriman/konfirmasi', name: 'mbg3-pengiriman-konfirmasi', component: () => import('./views/KonfirmasiPenerimaanView.vue'), meta: { pageTitle: 'Konfirmasi Penerimaan', roles: ['OPERATOR_SEKOLAH'] } },
<<<<<<< HEAD
  { path: 'pengiriman/:id(PGR\\d+)', redirect: to => `/mbg3/pengiriman?detail=${String(to.params.id)}` },
=======
  { path: 'pengiriman/:id(PGR\\d+)', name: 'mbg3-pengiriman-detail', component: () => import('./views/PengirimanDetailView.vue'), meta: { pageTitle: 'Detail Pengiriman', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'] } },
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
  { path: 'pengiriman/create', name: 'mbg3-pengiriman-create', component: () => import('./views/AlokasiFormView.vue'), meta: { pageTitle: 'Buat Alokasi', roles: ['PETUGAS_SPPG'] } },
  { path: 'pengiriman/:id/berangkat', name: 'mbg3-pengiriman-berangkat', component: () => import('./views/PengirimanAksiView.vue'), meta: { pageTitle: 'Catat Keberangkatan', roles: ['PETUGAS_SPPG'], aksiPengiriman: 'BERANGKAT' } },
  { path: 'pengiriman/:id/gagal', name: 'mbg3-pengiriman-gagal', component: () => import('./views/PengirimanAksiView.vue'), meta: { pageTitle: 'Catat Pengiriman Gagal', roles: ['PETUGAS_SPPG'], aksiPengiriman: 'GAGAL' } },
  { path: 'pengiriman/antrian', name: 'mbg3-pengiriman-antrian', component: () => import('./views/PengirimanView.vue'), meta: { pageTitle: 'Antrian Konfirmasi', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] } },
  { path: 'laporan', name: 'mbg3-laporan', component: () => import('./views/LaporanView.vue'), meta: { pageTitle: 'Laporan', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] } },
  { path: 'statistik', name: 'mbg3-statistik', component: () => import('./views/StatistikView.vue'), meta: { pageTitle: 'Statistik', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] } },
  { path: 'riwayat', name: 'mbg3-riwayat', component: () => import('./views/RiwayatView.vue'), meta: { pageTitle: 'Audit Trail', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] } },
]

export default ruteMbg3
