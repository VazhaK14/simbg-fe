import type { Component } from 'vue'
import { ContactRound, House, School, TriangleAlert, UserCog, Users } from '@lucide/vue'
import { boleh, ROLE_LIHAT_INSIDEN } from '@/modules/mbg2/utils/akses'

export interface NavigationItem {
  label: string
  to: string
  icon: Component
}

export interface NavigationGroup {
  label: string
  items: NavigationItem[]
}

export const navigationGroups: NavigationGroup[] = [
  {
    label: 'Utama',
    items: [{ label: 'Home', to: '/', icon: House }],
  },
  {
    label: 'Data',
    items: [
      { label: 'Sekolah', to: '/sekolah', icon: School },
      { label: 'Rombel', to: '/rombel', icon: Users },
      { label: 'Penerima Manfaat', to: '/penerima', icon: ContactRound },
    ],
  },
]

export function menuAktif(path: string, to: string): boolean {
  return to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`)
}

const grupAdministrasi: NavigationGroup = {
  label: 'Administrasi',
  items: [{ label: 'Akun', to: '/akun', icon: UserCog }],
}

const menuInsiden: NavigationItem = { label: 'Insiden', to: '/insiden', icon: TriangleAlert }

/** Menu dasar untuk semua pengguna; Insiden dan Administrasi hanya untuk peran yang berhak. */
export function grupNavigasiUntuk(role: string | null | undefined): NavigationGroup[] {
  const dasar = boleh(role, ROLE_LIHAT_INSIDEN)
    ? navigationGroups.map((g) =>
        g.label === 'Data' ? { ...g, items: [...g.items, menuInsiden] } : g,
      )
    : navigationGroups
  return role === 'ADMIN' ? [...dasar, grupAdministrasi] : dasar
}
