import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { readApiBaseUrl, parseEnv } from '@/lib/env'
import { getErrorMessage } from '@/lib/errorHandler'
import { formatDate, formatDateTime, todayJakarta } from '@/lib/format'
import { buatHttp } from '@/shared/api/http'

const request = buatHttp('http://localhost:8082/api/')
const item = z.object({ id: z.string(), keterangan: z.string().nullable() })
const data = { id: 'PM-1', keterangan: null }
const envelope = { status: 200, message: 'OK', timestamp: '2026-11-24T09:00:00' }

afterEach(() => vi.unstubAllGlobals())

function stubResponse(response: Response) {
  const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetch)
  return fetch
}

describe('konfigurasi dan format Jakarta', () => {
  it('menormalisasi URL modul dan mempertahankan path API', () => {
    expect(
      parseEnv({
        BASE_URL: '/portal',
        VITE_MBG2_API_URL: ' https://example.test/api// ',
      }),
    ).toMatchObject({
      appBasePath: '/portal/',
      MBG2_BASE_URL: 'https://example.test/api',
    })
    expect(parseEnv({ VITE_MBG2_API_URL: ' ' }).MBG2_BASE_URL).toBe('http://localhost:8082')
    expect(parseEnv({}).MBG2_BASE_URL).toBe('http://localhost:8082')
    expect(() => parseEnv({ VITE_MBG2_API_URL: 'file:///api' })).toThrow('VITE_MBG2_API_URL')
    expect(readApiBaseUrl('VITE_MENU_API_URL', {})).toBeUndefined()
  })

  it('memakai offset Jakarta untuk waktu lokal dan menangani tanggal tidak valid', () => {
    expect(formatDateTime('2026-11-24T01:10:00')).toBe(formatDateTime('2026-11-23T18:10:00Z'))
    expect(formatDate('2026-11-23T18:10:00Z')).toBe(formatDate('2026-11-24'))
    expect(todayJakarta(new Date('2026-11-23T18:10:00Z'))).toBe('2026-11-24')
    expect(formatDate('2026-02-30')).toBe('-')
    expect(formatDateTime(null)).toBe('-')
  })
})

describe('klien fetch modular', () => {
  it('mengodekan query dan memvalidasi objek dengan field nullable', async () => {
    const fetch = stubResponse(Response.json({ ...envelope, data }))
    await expect(
      request({
        path: '/penerima',
        schema: item,
        query: { q: ' SD & SMP ', status: '', jenjang: null },
      }),
    ).resolves.toEqual(data)
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:8082/api/penerima?q=SD+%26+SMP',
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('menerima data berbentuk daftar dan menolak respons dengan schema salah', async () => {
    stubResponse(Response.json({ ...envelope, data: [data] }))
    await expect(request({ path: '/penerima', schema: item.array() })).resolves.toEqual([data])
    stubResponse(Response.json({ ...envelope, data: { id: 42 } }))
    const error = await request({ path: '/penerima', schema: item }).catch(getErrorMessage)
    expect(error).toBe('Data yang diterima dari server tidak sesuai format.')
  })

  it('mempertahankan status 404 serta pesan server dan menangani JSON rusak', async () => {
    stubResponse(Response.json({ message: 'Penerima tidak ada' }, { status: 404 }))
    await expect(request({ path: '/penerima/a', schema: item })).rejects.toMatchObject({
      status: 404,
      message: 'Penerima tidak ada',
    })
    stubResponse(new Response('<html/>', { status: 503 }))
    await expect(request({ path: '/penerima/a', schema: item })).rejects.toMatchObject({
      status: 503,
      message: 'Layanan sedang tidak tersedia. Coba lagi nanti.',
    })
    stubResponse(new Response('{invalid'))
    await expect(request({ path: '/penerima/a', schema: item })).rejects.toThrow(
      'Data yang diterima dari server tidak sesuai format.',
    )
  })

  it('meneruskan signal dan membedakan abort dari koneksi gagal', async () => {
    const signal = new AbortController().signal
    const abort = new DOMException('Aborted', 'AbortError')
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockRejectedValueOnce(abort)
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
    vi.stubGlobal('fetch', fetch)
    await expect(request({ path: '/penerima', schema: item, signal })).rejects.toBe(abort)
    expect(fetch.mock.calls[0]?.[1]?.signal).toBe(signal)
    await expect(request({ path: '/penerima', schema: item })).rejects.toMatchObject({ status: 0 })
  })
})
