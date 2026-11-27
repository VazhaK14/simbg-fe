import { describe, expect, it } from 'vitest'
import {
  escapeHtml,
  labelJenjang,
  labelKondisiKhusus,
  opsi,
} from '@/modules/mbg2/utils/format'
import { buatQuery } from '@/shared/api/http'
import { formatDate, formatDateTime } from '@/lib/format'

describe('format', () => {
  it('memformat tanggal dan waktu zona Jakarta', () => {
    expect(formatDate('2026-07-01')).toBe('1 Jul 2026')
    expect(formatDateTime('2026-09-22T10:00:00+07:00')).toContain('10:00')
  })

  it('mengembalikan tanda strip untuk nilai kosong atau tidak valid', () => {
    expect(formatDate(null)).toBe('-')
    expect(formatDateTime('bukan-tanggal')).toBe('-')
  })

  it('menampilkan label ramah untuk enum', () => {
    expect(labelJenjang.SMA_SMK).toBe('SMA/SMK')
    expect(labelKondisiKhusus.TIDAK_ADA).toBe('Tidak Ada')
    expect(opsi(labelJenjang).map((item) => item.nilai)).toEqual(['SD', 'SMP', 'SMA_SMK'])
  })

  it('menghindari HTML berbahaya', () => {
    expect(escapeHtml('<b>"x"</b>')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;')
  })
})

describe('buatQuery', () => {
  it('melewatkan parameter kosong', () => {
    expect(buatQuery({ status: '', q: ' depok ', jenjang: undefined })).toBe('?q=depok')
    expect(buatQuery()).toBe('')
  })
})
