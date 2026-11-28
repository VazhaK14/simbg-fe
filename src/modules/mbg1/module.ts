import {
  LayoutDashboard, Users, Wheat, ClipboardList, CalendarDays, ChartNoAxesColumn,
  CookingPot,
} from '@lucide/vue'
import type { ModuleDefinition } from '../types'
import {
  ROLE_HOME, ROLE_LIHAT_KELOMPOK, ROLE_LIHAT_BAHAN, ROLE_LIHAT_RESEP,
  ROLE_LIHAT_MENU, ROLE_STATISTIK,
} from './utils/akses'

export const mbg1Module: ModuleDefinition = {
  id: 'mbg1',
  label: 'SIMBG 1',
  name: 'Dapur dan Menu',
  description: 'Kelola bahan baku, resep, menu siklus, target gizi, dan biaya.',
  icon: CookingPot,
  entryForRole: () => '/mbg1',
  navigation: [
    { label: 'Utama', items: [{ label: 'Beranda', icon: LayoutDashboard, to: '/mbg1', roles: ROLE_HOME }] },
    { label: 'Data Master', items: [
      { label: 'Kelompok Sasaran', icon: Users, to: '/mbg1/kelompok-sasaran', roles: ROLE_LIHAT_KELOMPOK },
      { label: 'Bahan Baku', icon: Wheat, to: '/mbg1/bahan-baku', roles: ROLE_LIHAT_BAHAN },
    ] },
    { label: 'Perencanaan Menu', items: [
      { label: 'Resep', icon: ClipboardList, to: '/mbg1/resep', roles: ROLE_LIHAT_RESEP },
      { label: 'Menu Siklus', icon: CalendarDays, to: '/mbg1/menu-siklus', roles: ROLE_LIHAT_MENU },
    ] },
    { label: 'Laporan', items: [
      { label: 'Statistika Menu dan Biaya', icon: ChartNoAxesColumn, to: '/mbg1/statistik', roles: ROLE_STATISTIK },
    ] },
  ],
}
