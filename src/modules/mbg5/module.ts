import {
  Banknote,
  ChartNoAxesColumn,
  FileText,
  LayoutDashboard,
  Receipt,
  School,
  Siren,
} from '@lucide/vue'
import type { ModuleDefinition } from '../types'

export const roleKelolaAnggaran = ['ADMIN', 'KOORDINATOR_BGN'] as const
<<<<<<< HEAD
=======
export const roleKelolaKlaim = ['ADMIN', 'KEPALA_SPPG'] as const
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
export const roleRingkasan = [...roleKelolaAnggaran, 'KEPALA_SPPG'] as const

export const mbg5Module: ModuleDefinition = {
  id: 'mbg5',
  label: 'SIMBG 5',
  name: 'Anggaran',
  description: 'Pantau anggaran, klaim, tagihan, dan denda insiden untuk pertanggungjawaban biaya.',
  icon: Banknote,
  navigation: [
    {
      label: 'Utama',
      items: [{ label: 'Beranda', icon: LayoutDashboard, to: '/mbg5', roles: roleRingkasan }],
    },
    {
      label: 'Data dan Anggaran',
      items: [
        { label: 'Sekolah', icon: School, to: '/mbg5/sekolah', roles: roleRingkasan },
        { label: 'Anggaran', icon: Banknote, to: '/mbg5/anggaran', roles: roleKelolaAnggaran },
      ],
    },
    {
      label: 'Pertanggungjawaban',
      items: [
<<<<<<< HEAD
        { label: 'Klaim', icon: FileText, roles: roleRingkasan },
        { label: 'Invoice', icon: Receipt, roles: roleRingkasan },
        {
          label: 'Statistik Klaim dan Invoice',
          icon: ChartNoAxesColumn,
=======
        { label: 'Klaim', icon: FileText, to: '/mbg5/klaim', roles: roleRingkasan },
        { label: 'Invoice', icon: Receipt, to: '/mbg5/invoice', roles: roleRingkasan },
        {
          label: 'Statistik Klaim dan Invoice',
          icon: ChartNoAxesColumn,
          to: '/mbg5/statistik',
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
          roles: roleKelolaAnggaran,
        },
        { label: 'Denda Insiden', icon: Siren, roles: [...roleKelolaAnggaran, 'OPERATOR_SEKOLAH'] },
      ],
    },
  ],
}
