import type { Component } from 'vue'
import { ContactRound, House, School, UserCog, Users } from '@lucide/vue'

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

/** Menu dasar untuk semua pengguna; menu administrasi hanya muncul untuk ADMIN. */
export function grupNavigasiUntuk(role: string | null | undefined): NavigationGroup[] {
  return role === 'ADMIN' ? [...navigationGroups, grupAdministrasi] : navigationGroups
}
