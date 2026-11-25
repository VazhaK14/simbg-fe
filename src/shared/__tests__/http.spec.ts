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
    vi.restoreAllMocks()
    sessionStorage.clear()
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

  it('mengirim JWT bearer dan credentials pada request MBG3', async () => {
    sessionStorage.setItem('simbg_token', 'token-uji')
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 200, message: 'Success', timestamp: 'x', data: [] }),
    })
    vi.stubGlobal('fetch', fetchPalsu)

    await buatHttp('http://localhost:8083/api').get('/jadwal')

    expect(fetchPalsu).toHaveBeenCalledWith('http://localhost:8083/api/jadwal', expect.objectContaining({
      credentials: 'include',
      headers: expect.objectContaining({ Authorization: 'Bearer token-uji' }),
    }))
  })

  it('on 401 removes the expired session and announces unauthorized', async () => {
    sessionStorage.setItem('simbg_token', 'expired-token')
    sessionStorage.setItem('simbg_user', '{"role":"ADMIN"}')
    const dispatch = vi.spyOn(window, 'dispatchEvent')
    vi.stubGlobal('fetch', vi.fn<FetchPalsu>().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ status: 401, message: 'Sesi berakhir, silakan login kembali', timestamp: 'x', data: null }),
    }))

    await expect(buatHttp('http://localhost:8083/api').get('/home')).rejects.toMatchObject({ status: 401 })

    expect(sessionStorage.getItem('simbg_token')).toBeNull()
    expect(sessionStorage.getItem('simbg_user')).toBeNull()
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'simbg:unauthorized' }))
  })

  it('announces forbidden and unavailable services with the backend message', async () => {
    const dispatch = vi.spyOn(window, 'dispatchEvent')
    vi.stubGlobal('fetch', vi.fn<FetchPalsu>()
      .mockResolvedValueOnce({
        ok: false, status: 403,
        json: async () => ({ status: 403, message: 'Akses ditolak', timestamp: 'x', data: null }),
      })
      .mockResolvedValueOnce({
        ok: false, status: 503,
        json: async () => ({ status: 503, message: 'MBG1 tidak tersedia', timestamp: 'x', data: null }),
      }))

    await expect(buatHttp('http://localhost:8083/api').get('/sekolah')).rejects.toMatchObject({ status: 403 })
    await expect(buatHttp('http://localhost:8083/api').get('/jadwal')).rejects.toMatchObject({ status: 503 })

    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({
      type: 'simbg:forbidden', detail: { message: 'Akses ditolak' },
    }))
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({
      type: 'simbg:service-unavailable', detail: { service: 'MBG1', message: 'MBG1 tidak tersedia' },
    }))
  })
})
