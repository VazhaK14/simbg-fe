import { expect, it } from 'vitest'
import { dapatKeluarkanStok, validasiPerubahanStok } from '../stok'

it('menerima jumlah desimal dan jumlah tepat sebesar stok', () => {
  expect(validasiPerubahanStok('2.5', ' koreksi ', { maksimum: 2.5 })).toEqual({
    ok: true,
    jumlah: 2.5,
    keterangan: 'koreksi',
  })
})

it('menolak jumlah kosong, nonpositif, atau melebihi stok, serta keterangan tidak valid', () => {
  for (const value of ['', 0, -1, Infinity, null]) {
    expect(validasiPerubahanStok(value, '', {}).ok).toBe(false)
  }
  expect(validasiPerubahanStok('3', '', { maksimum: 2 }).ok).toBe(false)
  expect(validasiPerubahanStok('1', '  ', { wajibKeterangan: true }).ok).toBe(false)
  expect(validasiPerubahanStok('1', 'x'.repeat(256), {}).ok).toBe(false)
})

it('hanya mengizinkan pengeluaran kedaluwarsa jika masih ada stok', () => {
  expect(dapatKeluarkanStok({ statusMasaSimpan: 'KEDALUWARSA', stokTersedia: 1 })).toBe(true)
  expect(dapatKeluarkanStok({ statusMasaSimpan: 'KEDALUWARSA', stokTersedia: 0 })).toBe(false)
  expect(dapatKeluarkanStok({ statusMasaSimpan: 'AMAN', stokTersedia: 4 })).toBe(false)
})
