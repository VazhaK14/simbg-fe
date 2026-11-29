import { beforeEach, describe, expect, it, vi } from 'vitest'
import router from '@/router'
import { type onSessionExpired, restoreSession } from '@/shared/auth/session'
import { mbg5Module } from '../module'

vi.mock('@/shared/auth/session', () => ({
  onSessionExpired: vi.fn<typeof onSessionExpired>(),
  restoreSession: vi.fn<typeof restoreSession>(),
}))

const halamanRingkasan = ['/mbg5', '/mbg5/sekolah']
<<<<<<< HEAD
=======
const halamanLihatKlaim = ['/mbg5/klaim', '/mbg5/klaim/CLM0901']
const halamanLihatInvoice = ['/mbg5/invoice', '/mbg5/invoice/INV-MBG-2026-0901']
const halamanKelolaKlaim = [
  '/mbg5/klaim/tambah',
  '/mbg5/klaim/CLM0901/item/tambah',
  '/mbg5/klaim/CLM0901/item/CLI0901/ubah',
]
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
const halamanAnggaran = [
  '/mbg5/anggaran',
  '/mbg5/anggaran/tambah',
  '/mbg5/anggaran/ANG0901',
  '/mbg5/anggaran/ANG0901/komponen',
  '/mbg5/anggaran/ANG0901/komponen/tambah',
  '/mbg5/anggaran/ANG0901/komponen/BGC0901',
  '/mbg5/anggaran/ANG0901/komponen/BGC0901/ubah',
]

describe('akses halaman SIMBG5', () => {
  beforeEach(async () => {
    vi.mocked(restoreSession).mockReset()
    await router.replace('/')
  })

  it.each(['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG', 'OPERATOR_SEKOLAH', 'AHLI_GIZI'])(
    'menerapkan akses rute dan menu untuk %s',
    async (role) => {
      vi.mocked(restoreSession).mockResolvedValue({ id: 'USR0001', nama: 'Pengguna', role })

      const bisaKelola = role === 'ADMIN' || role === 'KOORDINATOR_BGN'
      const bisaLihat = bisaKelola || role === 'KEPALA_SPPG'
<<<<<<< HEAD
      for (const path of halamanRingkasan) {
        await router.push(path)
        expect(router.currentRoute.value.path).toBe(bisaLihat ? path : '/403')
      }
      for (const path of halamanAnggaran) {
        await router.push(path)
        expect(router.currentRoute.value.path).toBe(bisaKelola ? path : '/403')
      }
=======
      const bisaKelolaKlaim = role === 'ADMIN' || role === 'KEPALA_SPPG'
      for (const path of [...halamanRingkasan, ...halamanLihatKlaim, ...halamanLihatInvoice]) {
        await router.push(path)
        expect(router.currentRoute.value.path).toBe(bisaLihat ? path : '/403')
      }
      for (const path of [...halamanAnggaran, '/mbg5/invoice/terbitkan', '/mbg5/statistik']) {
        await router.push(path)
        expect(router.currentRoute.value.path).toBe(bisaKelola ? path : '/403')
      }
      for (const path of halamanKelolaKlaim) {
        await router.push(path)
        expect(router.currentRoute.value.path).toBe(bisaKelolaKlaim ? path : '/403')
      }
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876

      const menu = mbg5Module.navigation
        .flatMap(({ items }) => items)
        .filter(({ to, roles }) => to && (!roles || roles.includes(role)))
        .map(({ to }) => to)
      expect(menu).toEqual([
        ...(bisaLihat ? halamanRingkasan : []),
        ...(bisaKelola ? ['/mbg5/anggaran'] : []),
<<<<<<< HEAD
=======
        ...(bisaLihat ? ['/mbg5/klaim', '/mbg5/invoice'] : []),
        ...(bisaKelola ? ['/mbg5/statistik'] : []),
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
      ])
    },
  )
})
