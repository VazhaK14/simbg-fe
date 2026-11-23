import type { Component } from 'vue'
import { House, School, Users, ContactRound, LayoutGrid } from '@lucide/vue'
import { modul } from '@/modules'

const ikonModul: Record<string, Component> = {
  '/sekolah': School,
  '/rombel': Users,
  '/penerima': ContactRound,
}

export const menuUtama = [
  { label: 'Home', ke: '/', awalan: '', ikon: House },
  ...modul
    .flatMap((m) => m.menu)
    .map((item) => ({
      ...item,
      ikon: ikonModul[item.awalan] ?? LayoutGrid,
    })),
]

export function menuAktif(path: string, awalan: string): boolean {
  return awalan === '' ? path === '/' : path === awalan || path.startsWith(`${awalan}/`)
}
