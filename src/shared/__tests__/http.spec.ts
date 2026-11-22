import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, buatHttp, buatQuery, pesanGalat } from '@/shared/api/http'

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
type FetchPalsu = () => Promise<Partial<Response>>
describe('buatHttp', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('memakai alamat dasar yang diberikan', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 200, message: 'Success', timestamp: 'x', data: [1] }),
    })
    vi.stubGlobal('fetch', fetchPalsu)

    const hasil = await buatHttp('http://layanan-lain/api').get<number[]>('/sekolah', { q: 'a' })

    expect(fetchPalsu).toHaveBeenCalledWith(
      'http://layanan-lain/api/sekolah?q=a',
      expect.objectContaining({ method: 'GET' }),
    )
    expect(hasil).toEqual([1])
  })

  it('melempar ApiError berisi pesan dari server', async () => {
    vi.stubGlobal(
      'fetch',
        vi.fn<FetchPalsu>().mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => ({ status: 404, message: 'Sekolah tidak ditemukan', timestamp: 'x', data: null }),
      }),
    )

    await expect(buatHttp('http://layanan-lain/api').get('/sekolah/SKL9999')).rejects.toMatchObject({
      status: 404,
      message: 'Sekolah tidak ditemukan',
    })
  })
})