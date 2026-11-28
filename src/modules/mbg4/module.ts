import {
  ArrowLeftRight,
  Boxes,
  Clock3,
  CookingPot,
  Handshake,
  LayoutDashboard,
  PackageCheck,
  ShoppingCart,
  Utensils,
  Warehouse,
  Wheat,
} from '@lucide/vue'
import type { ModuleDefinition } from '../types'

const operations = ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'PETUGAS_SPPG']
const stockRead = [...operations, 'AHLI_GIZI']
export const pemasokWriteRoles = ['ADMIN', 'KEPALA_SPPG']
export const penerimaanWriteRoles = ['ADMIN', 'PETUGAS_SPPG']
export const pesananWriteRoles = ['ADMIN', 'KEPALA_SPPG', 'PETUGAS_SPPG']
export const pesananFinalizeRoles = ['ADMIN', 'KEPALA_SPPG']
export const stockWriteRoles = ['ADMIN', 'PETUGAS_SPPG']
export const pemakaianWriteRoles = ['ADMIN', 'PETUGAS_SPPG']
export const filterDapurRoles = ['ADMIN', 'KOORDINATOR_BGN']
const masterDataPermissions = {
  sinkron: ['ADMIN'],
  ubahStokMinimum: ['ADMIN', 'KEPALA_SPPG'],
}

export function canManageMasterData(action: keyof typeof masterDataPermissions, role?: string) {
  return role !== undefined && masterDataPermissions[action].includes(role)
}

export const mbg4Features = {
  home: { path: '', label: 'Beranda', icon: LayoutDashboard, roles: operations },
  dapur: { path: 'dapur', label: 'Dapur', icon: CookingPot, roles: operations },
  bahan: { path: 'bahan', label: 'Bahan Baku', icon: Wheat, roles: operations },
  pemasok: { path: 'pemasok', label: 'Pemasok', icon: Handshake, roles: operations },
  pesanan: { path: 'pesanan', label: 'Pesanan Pembelian', icon: ShoppingCart, roles: operations },
  penerimaan: {
    path: 'penerimaan',
    label: 'Penerimaan Barang',
    icon: PackageCheck,
    roles: operations,
  },
  persediaan: { path: 'persediaan', label: 'Persediaan', icon: Warehouse, roles: stockRead },
  mutasi: { path: 'mutasi', label: 'Mutasi Stok', icon: ArrowLeftRight, roles: operations },
  masaSimpan: {
    path: 'persediaan/masa-simpan',
    label: 'Masa Simpan',
    icon: Clock3,
    roles: operations,
  },
  pemakaian: { path: 'pemakaian', label: 'Pemakaian Bahan', icon: Utensils, roles: stockRead },
}
export type Mbg4Feature = keyof typeof mbg4Features

export function mbg4Href(feature: Mbg4Feature) {
  const { path } = mbg4Features[feature]
  return path ? `/mbg4/${path}` : '/mbg4'
}

const menuGroups: { label: string; features: Mbg4Feature[] }[] = [
  { label: 'Utama', features: ['home'] },
  { label: 'Data Master', features: ['dapur', 'bahan', 'pemasok'] },
  { label: 'Pengadaan', features: ['pesanan', 'penerimaan'] },
  { label: 'Persediaan', features: ['persediaan', 'mutasi', 'masaSimpan', 'pemakaian'] },
]

export const mbg4Module: ModuleDefinition = {
  id: 'mbg4',
  label: 'SIMBG 4',
  name: 'Pengadaan dan Persediaan',
  description: 'Kelola pemasok, pembelian, penerimaan barang, dan pemakaian stok dapur.',
  icon: Boxes,
  entryForRole: (role) => mbg4Href(role === 'AHLI_GIZI' ? 'pemakaian' : 'home'),
  navigation: menuGroups.map(({ label, features }) => ({
    label,
    items: features.map((feature) => ({ ...mbg4Features[feature], to: mbg4Href(feature) })),
  })),
}
