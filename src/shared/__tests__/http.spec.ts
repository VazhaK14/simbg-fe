import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { ApiError } from '@/lib/errorHandler'
import { getErrorMessage } from '@/lib/errorHandler'
import { buatHttp, buatQuery } from '@/shared/api/http'

describe('buatQuery', () => {
  it('mengabaikan nilai kosong dan merapikan spasi', () => {
    expect(buatQuery({ q: '  budi ', status: '', jenjang: undefined, tahun: 2026 })).toBe(
      '?q=budi&tahun=2026',
    )
  })

  it('mengembalikan string kosong tanpa parameter', () => {
    expect(buatQuery()).toBe('')
    expect(buatQuery({ a: '', b: null })).toBe('')
  })
})

describe('getErrorMessage', () => {
  it('memakai pesan dari ApiError', () => {
    expect(getErrorMessage(new ApiError('NPSN sudah terdaftar', 409))).toBe('NPSN sudah terdaftar')
  })

  it('memakai pesan umum untuk galat lain', () => {
    expect(getErrorMessage(new Error('x'))).toBe('Terjadi kesalahan yang tidak terduga.')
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

    const hasil = await buatHttp('http://layanan-lain/api')({
      path: '/sekolah',
      schema: z.number().array(),
      query: { q: 'a' },
    })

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
        json: async () => ({
          status: 404,
          message: 'Sekolah tidak ditemukan',
          timestamp: 'x',
          data: null,
        }),
      }),
    )

    await expect(
      buatHttp('http://layanan-lain/api')({
        path: '/sekolah/SKL9999',
        schema: z.object({ id: z.string() }),
      }),
    ).rejects.toMatchObject({ status: 404, message: 'Sekolah tidak ditemukan' })
  })

  it('mengirim FormData dengan bearer dan membiarkan fetch mengatur batas multipart', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 201, message: 'Tersimpan', timestamp: 'x', data: 'BPE0901' }),
    })
    vi.stubGlobal('fetch', fetchPalsu)
    const body = new FormData()
    body.append('file', new File(['bukti'], 'bukti.pdf', { type: 'application/pdf' }))

    await expect(
      buatHttp('http://layanan-lain')({
        path: '/bukti',
        method: 'POST',
        schema: z.string(),
        body,
        token: 'token',
      }),
    ).resolves.toBe('BPE0901')
    expect(fetchPalsu).toHaveBeenCalledWith(
      'http://layanan-lain/bukti',
      expect.objectContaining({
        body,
        headers: new Headers({ Accept: 'application/json', Authorization: 'Bearer token' }),
      }),
    )
  })

  it('membaca file autentikasi sebagai Blob dan tetap membaca pesan galat JSON', async () => {
    const file = new Blob(['bukti'], { type: 'application/pdf' })
    const fetchPalsu = vi
      .fn<FetchPalsu>()
      .mockResolvedValueOnce({ ok: true, blob: async () => file })
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ message: 'Bukti pengeluaran tidak ditemukan' }),
      })
    vi.stubGlobal('fetch', fetchPalsu)
    const request = buatHttp('http://layanan-lain')
    const opsi = { path: '/bukti/BPE0901/file', response: 'blob', token: 'token' } as const

    await expect(request(opsi)).resolves.toBe(file)
    await expect(request(opsi)).rejects.toMatchObject({
      status: 404,
      message: 'Bukti pengeluaran tidak ditemukan',
    })
    expect(fetchPalsu).toHaveBeenCalledWith(
      'http://layanan-lain/bukti/BPE0901/file',
      expect.objectContaining({
        headers: new Headers({ Accept: '*/*', Authorization: 'Bearer token' }),
      }),
    )
  })
})
