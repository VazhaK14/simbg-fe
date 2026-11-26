import {
  LayoutDashboard,
  CalendarDays,
  ChartNoAxesColumn,
  ClipboardList,
  CookingPot,
  Users,
  Wheat,
} from '@lucide/vue'
import type { ModuleDefinition } from '../types'

export const mbg1Module: ModuleDefinition = {
  id: 'mbg1',
  label: 'SIMBG 1',
  name: 'Dapur dan Menu',
  description: 'Rencanakan resep dan menu siklus sesuai target gizi, kebutuhan porsi, dan biaya.',
  icon: CookingPot,
  navigation: [
    { label: 'Utama', items: [{ label: 'Beranda', icon: LayoutDashboard, to: '/mbg1' }] },
    {
      label: 'Perencanaan',
      items: [
        { label: 'Kelompok Sasaran', icon: Users },
        { label: 'Bahan Baku', icon: Wheat },
        { label: 'Resep', icon: ClipboardList },
        { label: 'Menu Siklus', icon: CalendarDays },
      ],
    },
    {
      label: 'Laporan',
      items: [{ label: 'Statistika Menu dan Biaya', icon: ChartNoAxesColumn }],
    },
  ],
}
