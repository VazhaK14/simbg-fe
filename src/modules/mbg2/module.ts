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
import {
  halamanAwal,
  ROLE_ANTRIAN_PENERIMA,
  ROLE_HOME,
  ROLE_LIHAT_INSIDEN,
  ROLE_LIHAT_PENERIMA,
  ROLE_LIHAT_ROMBEL,
  ROLE_LIHAT_SEKOLAH,
  ROLE_STATISTIK_INSIDEN,
} from './utils/akses'

export const mbg2Module: ModuleDefinition = {
  id: 'mbg2',
  label: 'SIMBG 2',
  name: 'Sekolah dan Penerima Manfaat',
  description: 'Kelola sekolah mitra, rombongan belajar, dan pendataan penerima manfaat.',
  icon: School,
  entryForRole: (role) => (role ? halamanAwal(role) : '/mbg2'),
  navigation: [
    {
      label: 'Utama',
      items: [{ label: 'Beranda', icon: LayoutDashboard, to: '/mbg2', roles: ROLE_HOME }],
    },
    {
      label: 'Pendataan',
      items: [
        { label: 'Sekolah', icon: School, to: '/mbg2/sekolah', roles: ROLE_LIHAT_SEKOLAH },
        { label: 'Rombongan Belajar', icon: Users, to: '/mbg2/rombel', roles: ROLE_LIHAT_ROMBEL },
        {
          label: 'Penerima Manfaat',
          icon: ContactRound,
          to: '/mbg2/penerima',
          roles: ROLE_LIHAT_PENERIMA,
        },
        {
          label: 'Antrian Verifikasi',
          icon: ClipboardCheck,
          to: '/mbg2/penerima/antrian-verifikasi',
          roles: ROLE_ANTRIAN_PENERIMA,
        },
        {
          label: 'Statistik Pendataan dan Verifikasi',
          icon: ChartNoAxesColumn,
          to: '/mbg2/penerima/statistik',
          roles: ROLE_ANTRIAN_PENERIMA,
        },
      ],
    },
    {
      label: 'Insiden',
      items: [
        { label: 'Laporan Insiden', icon: Siren, to: '/mbg2/insiden', roles: ROLE_LIHAT_INSIDEN },
        {
          label: 'Statistik Laporan Insiden',
          icon: ChartNoAxesColumn,
          to: '/mbg2/insiden/statistik',
          roles: ROLE_STATISTIK_INSIDEN,
        },
      ],
    },
  ],
}
