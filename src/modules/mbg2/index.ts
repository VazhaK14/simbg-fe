import type { ModulAplikasi } from '@/modules/types'
import { ruteMbg2 } from './routes'

export const mbg2: ModulAplikasi = {
  kode: 'mbg2',
  nama: 'Sekolah dan Penerima Manfaat',
  menu: [
    { label: 'Sekolah', ke: '/sekolah', awalan: '/sekolah' },
    { label: 'Rombel', ke: '/rombel', awalan: '/rombel' },
    { label: 'Penerima Manfaat', ke: '/penerima', awalan: '/penerima' },
  ],
  routes: ruteMbg2,
}