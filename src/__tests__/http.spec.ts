import { describe, expect, it } from 'vitest'
import { ApiError, buatQuery, pesanGalat } from '@/api/http'

describe('buatQuery', () => {
  it('mengabaikan nilai kosong dan merapikan spasi', () => {
    expect(buatQuery({ q: '  budi ', status: '', jenjang: undefined, tahun: 2026 })).toBe('?q=budi&tahun=2026')
  })

  it('mengembalikan string kosong tanpa parameter', () => {
    expect(buatQuery()).toBe('')
    expect(buatQuery({ a: '', b: null })).toBe('')
  })
})

describe('pesanGalat', () => {
  it('memakai pesan dari ApiError', () => {
    expect(pesanGalat(new ApiError('NPSN sudah terdaftar', 409))).toBe('NPSN sudah terdaftar')
  })

  it('memakai pesan umum untuk galat lain', () => {
    expect(pesanGalat(new Error('x'))).toBe('Terjadi kesalahan yang tidak terduga.')
  })
})
