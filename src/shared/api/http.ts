import type { output, ZodType } from 'zod'
import {
  ApiError,
  isAbortError,
  createHttpError,
  createNetworkError,
  INVALID_RESPONSE_MESSAGE,
} from '@/lib/errorHandler'
import { responseEnvelopeSchema } from '@/lib/schema'

export { getErrorMessage as pesanGalat } from '@/lib/errorHandler'

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'
type Params = Record<string, string | number | null | undefined>

interface RequestOptions<T extends ZodType> {
  path: string
  schema: T
  method?: Method
  query?: Params
  body?: unknown
  signal?: AbortSignal
  token?: string
}

export function buatQuery(params?: Params): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === null || value === undefined) continue
    const text = String(value).trim()
    if (text !== '') query.set(key, text)
  }
  const result = query.toString()
  return result ? `?${result}` : ''
}

export interface OpsiHttp {
  /** Mengambil token bearer yang akan dikirim pada header Authorization. */
  token?: () => string | null
  /** Dipanggil saat server menolak token yang dikirim (401), misalnya untuk menghapus sesi. */
  saatTidakSah?: () => void
}

export function buatHttp(baseUrl: string, opsi: OpsiHttp = {}) {
  const base = baseUrl.replace(/\/+$/, '')

  return async function request<T extends ZodType>(options: RequestOptions<T>): Promise<output<T>> {
    const { path, schema, method = 'GET', query, body, signal } = options
    const url = `${base}/${path.replace(/^\/+/, '')}${buatQuery(query)}`
    const headers = new Headers({ Accept: 'application/json' })
    const serialized = body === undefined ? undefined : JSON.stringify(body)
    if (serialized !== undefined) headers.set('Content-Type', 'application/json')
    const token = options.token ?? opsi.token?.() ?? null
    if (token) headers.set('Authorization', `Bearer ${token}`)

    let response: Response
    try {
      response = await fetch(url, { method, headers, body: serialized, signal })
    } catch (error) {
      if (signal?.aborted || isAbortError(error)) throw error
      throw createNetworkError()
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch (error) {
      if (signal?.aborted || isAbortError(error)) throw error
      if (!response.ok) {
        if (response.status === 401 && token) opsi.saatTidakSah?.()
        throw createHttpError(response.status, undefined)
      }
      throw new ApiError(INVALID_RESPONSE_MESSAGE, response.status)
    }

    if (!response.ok) {
      if (response.status === 401 && token) opsi.saatTidakSah?.()
      if (response.status === 403 && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('simbg:forbidden', { detail: { message: getApiMessage(payload) } }))
      }
      if (response.status === 503 && typeof window !== 'undefined') {
        const detail = getApiMessage(payload)
        const serviceUrl = new URL(base, window.location.origin)
        const port = serviceUrl.port
        const named = detail.match(/MBG[1-5]|Profile/i)?.[0]
        const service = named ?? ({
          '8081': 'MBG1', '8082': 'MBG2', '8083': 'MBG3', '8084': 'MBG4', '8085': 'MBG5', '8080': 'Profile',
          '52.87.56.189': 'MBG1', '54.198.37.238': 'MBG2', '52.206.144.46': 'MBG3',
          '44.210.155.137': 'MBG4', '18.205.125.141': 'Profile', 'simbg5.trueardian.com': 'MBG5',
        }[port || serviceUrl.hostname] ?? 'Layanan SIMBG')
        window.dispatchEvent(new CustomEvent('simbg:service-unavailable', { detail: { service, message: detail } }))
      }
      throw createHttpError(response.status, payload)
    }
    return schema.parse(responseEnvelopeSchema.parse(payload).data)
  }
}

function getApiMessage(payload: unknown): string {
  if (!payload || typeof payload !== 'object' || !('message' in payload)) return 'Terjadi kesalahan pada server.'
  const message = (payload as { message?: unknown }).message
  return typeof message === 'string' && message.trim() ? message : 'Terjadi kesalahan pada server.'
}
