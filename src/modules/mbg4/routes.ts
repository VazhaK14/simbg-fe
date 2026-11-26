import type { Component } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { mbg4Features, type Mbg4Feature } from './module'

const pages: Partial<Record<Mbg4Feature, () => Promise<{ default: Component }>>> = {
  home: () => import('./views/HomeView.vue'),
  dapur: () => import('./views/DapurView.vue'),
  bahan: () => import('./views/BahanBakuView.vue'),
  masaSimpan: () => import('./views/MasaSimpanView.vue'),
  pemakaian: () => import('./views/PemakaianView.vue'),
}
const unavailable = () => import('@/views/UnavailableView.vue')

export const mbg4Routes: RouteRecordRaw[] = (Object.keys(mbg4Features) as Mbg4Feature[]).map(
  (feature) => {
    const { path, label, roles } = mbg4Features[feature]
    const page = pages[feature]
    return {
      path,
      name: `mbg4-${feature}`,
      component: page ?? unavailable,
      props: page
        ? undefined
        : {
            title: label,
            description: 'Fitur ini sedang disiapkan.',
          },
      meta: { pageTitle: feature === 'masaSimpan' ? 'Prioritas Masa Simpan' : label, roles },
    }
  },
)

export default mbg4Routes
