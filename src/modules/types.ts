import type { RouteRecordRaw } from 'vue-router'

export interface ItemMenu {
  label: string
  ke: string
  awalan: string
}

export interface ModulAplikasi {
  kode: string
  nama: string
  menu: ItemMenu[]
  routes: RouteRecordRaw[]
}