import type { BaseResponse } from '@/shared/types/base'


export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'
type Params = Record<string, string | number | null | undefined>

export function buatQuery(params?: Params): string {
  if (!params) {
    return ''
  }
  const query = new URLSearchParams()
  for (const [kunci, nilai] of Object.entries(params)) {
    if (nilai !== null && nilai !== undefined && String(nilai).trim() !== '') {
      query.set(kunci, String(nilai).trim())
    }
  }
  const hasil = query.toString()
  return hasil ? `?${hasil}` : ''
}

async function kirim<T>(baseUrl: string, method: Method, path: string, body?: unknown): Promise<T> {
  let respons: Response
  try {
    const token = typeof window !== 'undefined' ? window.sessionStorage.getItem('simbg_token') : null
    respons = await fetch(`${baseUrl}${path}`, {
      method,
      credentials: 'include',
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Server tidak dapat dihubungi. Periksa koneksi lalu coba lagi.', 0)
  }
  let isi: BaseResponse<T> | null = null
  try {
    isi = (await respons.json()) as BaseResponse<T>
  } catch {
    isi = null
  }
  if (!respons.ok || isi === null) {
    const message = isi?.message ?? 'Terjadi kesalahan pada server.'
    if (typeof window !== 'undefined') {
      const port = new URL(baseUrl, window.location.origin).port
      const requestMbg3 = port === '8083'
      if (respons.status === 401 && !path.endsWith('/auth/login')) {
        window.sessionStorage.removeItem('simbg_token')
        window.sessionStorage.removeItem('simbg_user')
        window.dispatchEvent(new CustomEvent('simbg:unauthorized'))
      } else if (respons.status === 403) {
        window.dispatchEvent(new CustomEvent('simbg:forbidden', { detail: { message } }))
      } else if (respons.status === 503) {
        const namedService = message.match(/MBG[124]|Profile/i)?.[0]
        const service = namedService ?? (port === '8082' ? 'MBG2' : port === '8083' ? 'MBG3' : ['8080', '8086'].includes(port) ? 'Profile' : /(sekolah|penerima)/i.test(message) ? 'MBG2' : /(menu|resep)/i.test(message) ? 'MBG1' : requestMbg3 ? 'MBG3' : 'Service')
        window.dispatchEvent(new CustomEvent('simbg:service-unavailable', { detail: { service, message } }))
      }
    }
    throw new ApiError(message, respons.status)
  }
  return isi.data
}

export function buatHttp(baseUrl: string) {
  return {
    get: <T>(path: string, params?: Params) => kirim<T>(baseUrl, 'GET', `${path}${buatQuery(params)}`),
    post: <T>(path: string, body: unknown) => kirim<T>(baseUrl, 'POST', path, body),
    put: <T>(path: string, body?: unknown) => kirim<T>(baseUrl, 'PUT', path, body ?? {}),
    delete: <T>(path: string) => kirim<T>(baseUrl, 'DELETE', path),
  }
}

export const http = buatHttp(import.meta.env.VITE_MBG2_API_URL ?? 'http://localhost:8082/api')

export function pesanGalat(galat: unknown): string {
  if (galat instanceof ApiError) {
    return galat.message
  }
  return 'Terjadi kesalahan yang tidak terduga.'
}
