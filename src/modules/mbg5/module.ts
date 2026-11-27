import {
  LayoutDashboard,
  Banknote,
  Boxes,
  ChartNoAxesColumn,
  FileText,
  Receipt,
  School,
  Siren,
} from '@lucide/vue'
import type { ModuleDefinition } from '../types'

export const mbg5Module: ModuleDefinition = {
  id: 'mbg5',
  label: 'SIMBG 5',
  name: 'Anggaran',
  description: 'Pantau anggaran, klaim, tagihan, dan denda insiden untuk pertanggungjawaban biaya.',
  icon: Banknote,
  navigation: [
    { label: 'Utama', items: [{ label: 'Beranda', icon: LayoutDashboard, to: '/mbg5' }] },
    {
      label: 'Data dan Anggaran',
      items: [
        { label: 'Sekolah', icon: School },
        { label: 'Anggaran', icon: Banknote },
        { label: 'Komponen Anggaran', icon: Boxes },
      ],
    },
    {
      label: 'Pertanggungjawaban',
      items: [
        { label: 'Klaim', icon: FileText },
        { label: 'Invoice', icon: Receipt },
        { label: 'Statistik Klaim dan Invoice', icon: ChartNoAxesColumn },
        { label: 'Denda Insiden', icon: Siren },
      ],
    },
  ],
}
