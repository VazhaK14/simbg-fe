import { ZodError } from 'zod'

export const INVALID_RESPONSE_MESSAGE = 'Data yang diterima dari server tidak sesuai format.'
const NETWORK_ERROR_MESSAGE = 'Server tidak dapat dihubungi. Periksa koneksi lalu coba lagi.'
const DEFAULT_ERROR_MESSAGE = 'Terjadi kesalahan yang tidak terduga.'

const statusMessages: Readonly<Record<number, string>> = {
  400: 'Permintaan tidak valid.',
  401: 'Autentikasi diperlukan.',
  403: 'Kamu tidak memiliki akses untuk melakukan tindakan ini.',
  404: 'Data yang diminta tidak ditemukan.',
  409: 'Data tidak dapat diproses karena terjadi konflik.',
  422: 'Data yang diberikan belum dapat diproses.',
  429: 'Terlalu banyak permintaan. Coba lagi nanti.',
  500: 'Terjadi kesalahan pada server.',
  502: 'Layanan sedang tidak tersedia.',
  503: 'Layanan sedang tidak tersedia. Coba lagi nanti.',
  504: 'Server membutuhkan waktu terlalu lama untuk merespons.',
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly payload?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function isAbortError(error: unknown): boolean {
  return (
    error !== null && typeof error === 'object' && 'name' in error && error.name === 'AbortError'
  )
}

export function createHttpError(status: number, payload: unknown): ApiError {
  const message =
    payload && typeof payload === 'object' && 'message' in payload ? payload.message : undefined
  return new ApiError(
    (typeof message === 'string' && message.trim()) ||
      statusMessages[status] ||
      'Terjadi kesalahan pada server.',
    status,
    payload,
  )
}

export function createNetworkError(): ApiError {
  return new ApiError(NETWORK_ERROR_MESSAGE, 0)
}

export function getErrorMessage(error: unknown, fallback = DEFAULT_ERROR_MESSAGE): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof ZodError) return INVALID_RESPONSE_MESSAGE
  if (isAbortError(error)) return 'Permintaan dibatalkan.'
  return fallback
}
