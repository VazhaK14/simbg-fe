import type { Component } from 'vue'
import { ContactRound, House, School, Users } from '@lucide/vue'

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
