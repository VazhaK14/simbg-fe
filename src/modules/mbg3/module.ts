import {
  LayoutDashboard,
  CalendarDays,
  ChartNoAxesColumn,
  ClipboardCheck,
  CookingPot,
  PackageCheck,
  School,
  Truck,
} from '@lucide/vue'
import type { ModuleDefinition } from '../types'

export const mbg3Module: ModuleDefinition = {
  id: 'mbg3',
  label: 'SIMBG 3',
  name: 'Distribusi Porsi',
  description: 'Jadwalkan distribusi, lacak pengiriman, dan pantau penerimaan porsi di sekolah.',
  icon: Truck,
  navigation: [
    { label: 'Utama', items: [{ label: 'Beranda', icon: LayoutDashboard, to: '/mbg3', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'OPERATOR_SEKOLAH'] }] },
    {
      label: 'Data Master',
      items: [
        { label: 'Dapur', icon: CookingPot, to: '/mbg3/dapur', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] },
        { label: 'Sekolah', icon: School, to: '/mbg3/sekolah', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] },
      ],
    },
    {
      label: 'Distribusi',
      items: [
        { label: 'Jadwal Distribusi', icon: CalendarDays, to: '/mbg3/jadwal', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] },
        { label: 'Pengiriman', icon: Truck, to: '/mbg3/pengiriman', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] },
        { label: 'Pengiriman Saya', icon: PackageCheck, to: '/mbg3/pengiriman', roles: ['OPERATOR_SEKOLAH'] },
        { label: 'Konfirmasi Penerimaan', icon: ClipboardCheck, to: '/mbg3/pengiriman?view=konfirmasi', roles: ['OPERATOR_SEKOLAH'] },
        { label: 'Antrian Menunggu Konfirmasi', icon: ClipboardCheck, to: '/mbg3/pengiriman/antrian', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG'] },
        { label: 'Laporan Realisasi', icon: ClipboardCheck, to: '/mbg3/laporan', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] },
        { label: 'Statistik Distribusi', icon: ChartNoAxesColumn, to: '/mbg3/statistik', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] },
        { label: 'Audit Trail', icon: ClipboardCheck, to: '/mbg3/riwayat', roles: ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] },
      ],
    },
  ],
}
