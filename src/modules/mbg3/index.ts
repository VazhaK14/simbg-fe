import type { ModulAplikasi } from '@/modules/types'
import { ruteMbg3 } from './routes'

export const mbg3: ModulAplikasi = {
  kode: 'mbg3',
  nama: 'Distribusi Porsi',
  menu: [
    { label: 'Ringkasan MBG3', ke: '/mbg3', awalan: '/mbg3', roles: ['ADMIN','KOORDINATOR_BGN','KEPALA_SPPG','PETUGAS_SPPG'] },
    { label: 'Dapur', ke: '/mbg3/dapur', awalan: '/mbg3/dapur', roles: ['ADMIN','KOORDINATOR_BGN','KEPALA_SPPG','PETUGAS_SPPG'] },
    { label: 'Sekolah', ke: '/mbg3/sekolah', awalan: '/mbg3/sekolah', roles: ['ADMIN','KOORDINATOR_BGN','KEPALA_SPPG','PETUGAS_SPPG'] },
    { label: 'Jadwal', ke: '/mbg3/jadwal', awalan: '/mbg3/jadwal', roles: ['ADMIN','KOORDINATOR_BGN','KEPALA_SPPG','PETUGAS_SPPG'] },
    { label: 'Pengiriman', ke: '/mbg3/pengiriman', awalan: '/mbg3/pengiriman', roles: ['ADMIN','KOORDINATOR_BGN','KEPALA_SPPG','PETUGAS_SPPG'] },
    { label: 'Pengiriman Saya', ke: '/mbg3/pengiriman', awalan: '/mbg3/pengiriman', roles: ['OPERATOR_SEKOLAH'] },
    { label: 'Laporan', ke: '/mbg3/laporan', awalan: '/mbg3/laporan', roles: ['ADMIN','KOORDINATOR_BGN','KEPALA_SPPG'] },
    { label: 'Statistik', ke: '/mbg3/statistik', awalan: '/mbg3/statistik', roles: ['ADMIN','KOORDINATOR_BGN','KEPALA_SPPG'] },
    { label: 'Audit Trail', ke: '/mbg3/riwayat', awalan: '/mbg3/riwayat', roles: ['ADMIN','KOORDINATOR_BGN','KEPALA_SPPG'] },
  ],
  routes: ruteMbg3,
}
