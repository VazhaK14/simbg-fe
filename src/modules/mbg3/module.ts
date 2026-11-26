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
    { label: 'Utama', items: [{ label: 'Beranda', icon: LayoutDashboard, to: '/mbg3' }] },
    {
      label: 'Data Master',
      items: [
        { label: 'Dapur', icon: CookingPot },
        { label: 'Sekolah', icon: School },
      ],
    },
    {
      label: 'Distribusi',
      items: [
        { label: 'Jadwal Distribusi', icon: CalendarDays },
        { label: 'Pengiriman', icon: Truck },
        { label: 'Pengiriman Saya', icon: PackageCheck },
        { label: 'Antrian Menunggu Konfirmasi', icon: ClipboardCheck },
        { label: 'Statistik Distribusi', icon: ChartNoAxesColumn },
      ],
    },
  ],
}
