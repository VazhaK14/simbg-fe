import { describe, expect, it } from 'vitest'
import { bilanganPositif, hitungSubtotal, pesananFormSchema } from '../pesanan'

const row = { bahanBakuId: 'BHN0001', jumlahDipesan: 12, hargaSatuan: 3500 }
const form = {
  dapurId: 'DPR0001',
  pemasokId: 'SUP0001',
  tanggalPesanan: '2026-11-24',
  estimasiTiba: '2026-11-24',
  catatan: '',
  createDetailPesananRequest: [row],
}

describe('validasi pesanan pembelian', () => {
  it('menerima estimasi di hari yang sama dan menghitung subtotal', () => {
    expect(pesananFormSchema.safeParse(form).success).toBe(true)
    expect(hitungSubtotal('12', '3500')).toBe(42000)
  })

  it('menolak detail ganda, catatan terlalu panjang, dan jumlah tidak valid', () => {
    expect(
      pesananFormSchema.safeParse({ ...form, createDetailPesananRequest: [row, row] }).success,
    ).toBe(false)
    expect(pesananFormSchema.safeParse({ ...form, catatan: 'a'.repeat(256) }).success).toBe(false)
    for (const invalid of [0, -1, '1.25', '', null, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      expect(bilanganPositif(invalid)).toBeUndefined()
    }
  })

  it('menolak subtotal dan total di luar rentang bilangan bulat aman', () => {
    expect(hitungSubtotal(Number.MAX_SAFE_INTEGER, 2)).toBeUndefined()
    const first = { ...row, jumlahDipesan: 1, hargaSatuan: Number.MAX_SAFE_INTEGER }
    const second = { ...row, bahanBakuId: 'BHN0002' }
    expect(
      pesananFormSchema.safeParse({ ...form, createDetailPesananRequest: [first, second] }).success,
    ).toBe(false)
  })
})
