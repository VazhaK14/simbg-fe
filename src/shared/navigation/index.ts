import { House, School, Users, ContactRound } from '@lucide/vue'

export const menuUtama = [
  { label: 'Home', ke: '/', awalan: '', ikon: House },
  { label: 'Sekolah', ke: '/sekolah', awalan: '/sekolah', ikon: School },
  { label: 'Rombel', ke: '/rombel', awalan: '/rombel', ikon: Users },
  { label: 'Penerima Manfaat', ke: '/penerima', awalan: '/penerima', ikon: ContactRound },
]

export function menuAktif(path: string, awalan: string): boolean {
  return awalan === '' ? path === '/' : path === awalan || path.startsWith(`${awalan}/`)
}
