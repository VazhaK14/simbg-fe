import type { output, ZodType } from 'zod'
import {
  ApiError,
  isAbortError,
  createHttpError,
  createNetworkError,
  INVALID_RESPONSE_MESSAGE,
} from '@/lib/errorHandler'
import { responseEnvelopeSchema } from '@/lib/schema'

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

export function buatHttp(baseUrl: string) {
  const base = baseUrl.replace(/\/+$/, '')

  return async function request<T extends ZodType>(options: RequestOptions<T>): Promise<output<T>> {
    const { path, schema, method = 'GET', query, body, signal, token } = options
    const url = `${base}/${path.replace(/^\/+/, '')}${buatQuery(query)}`
    const headers = new Headers({ Accept: 'application/json' })
    if (token) headers.set('Authorization', `Bearer ${token}`)
    const serialized = body === undefined ? undefined : JSON.stringify(body)
    if (serialized !== undefined) headers.set('Content-Type', 'application/json')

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
      if (!response.ok) throw createHttpError(response.status, undefined)
      throw new ApiError(INVALID_RESPONSE_MESSAGE, response.status)
    }

    if (!response.ok) throw createHttpError(response.status, payload)
    return schema.parse(responseEnvelopeSchema.parse(payload).data)
  }
}
