import type { Component } from 'vue'
import { ContactRound, House, School, TriangleAlert, UserCog, Users } from '@lucide/vue'
import {
  boleh,
  ROLE_HOME,
  ROLE_LIHAT_INSIDEN,
  ROLE_LIHAT_PENERIMA,
  ROLE_LIHAT_ROMBEL,
  ROLE_LIHAT_SEKOLAH,
} from '@/modules/mbg2/utils/akses'

export interface NavigationItem {
  label: string
  to: string
  icon: Component
  roles?: readonly string[]
}

export interface NavigationGroup {
  label: string
  items: NavigationItem[]
}

export const navigationGroups: NavigationGroup[] = [
  {
    label: 'Utama',
    items: [{ label: 'Home', to: '/', icon: House, roles: ROLE_HOME }],
  },
  {
    label: 'Data',
    items: [
      { label: 'Sekolah', to: '/sekolah', icon: School, roles: ROLE_LIHAT_SEKOLAH },
      { label: 'Rombel', to: '/rombel', icon: Users, roles: ROLE_LIHAT_ROMBEL },
      {
        label: 'Penerima Manfaat',
        to: '/penerima',
        icon: ContactRound,
        roles: ROLE_LIHAT_PENERIMA,
      },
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

/** Menu yang tampil mengikuti peran; Administrasi hanya untuk ADMIN. */
export function grupNavigasiUntuk(role: string | null | undefined): NavigationGroup[] {
  const dasar = navigationGroups.map((g) => {
    const items = g.label === 'Data' ? [...g.items, menuInsiden] : g.items
    return {
      ...g,
      items: items.filter((i) =>
        i.to === '/insiden' ? boleh(role, ROLE_LIHAT_INSIDEN) : !i.roles || boleh(role, i.roles),
      ),
    }
  })
  const terisi = dasar.filter((g) => g.items.length > 0)
  return role === 'ADMIN' ? [...terisi, grupAdministrasi] : terisi
}
