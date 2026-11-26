import {
  LayoutDashboard,
  ChartNoAxesColumn,
  ClipboardCheck,
  ContactRound,
  School,
  Siren,
  Users,
} from '@lucide/vue'
import type { ModuleDefinition } from '../types'

export const mbg2Module: ModuleDefinition = {
  id: 'mbg2',
  label: 'SIMBG 2',
  name: 'Sekolah dan Penerima Manfaat',
  description: 'Kelola sekolah mitra, rombongan belajar, dan pendataan penerima manfaat.',
  icon: School,
  navigation: [
    { label: 'Utama', items: [{ label: 'Beranda', icon: LayoutDashboard, to: '/mbg2' }] },
    {
      label: 'Pendataan',
      items: [
        { label: 'Sekolah', icon: School, to: '/mbg2/sekolah' },
        { label: 'Rombongan Belajar', icon: Users, to: '/mbg2/rombel' },
        { label: 'Penerima Manfaat', icon: ContactRound, to: '/mbg2/penerima' },
        {
          label: 'Antrian Verifikasi',
          icon: ClipboardCheck,
          to: '/mbg2/penerima/antrian-verifikasi',
        },
        {
          label: 'Statistik Pendataan dan Verifikasi',
          icon: ChartNoAxesColumn,
          to: '/mbg2/penerima/statistik',
        },
      ],
    },
    {
      label: 'Insiden',
      items: [
        { label: 'Laporan Insiden', icon: Siren },
        { label: 'Statistik Laporan Insiden', icon: ChartNoAxesColumn },
      ],
    },
  ],
}
