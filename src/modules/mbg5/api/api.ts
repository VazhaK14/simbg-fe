import type { ZodType } from 'zod'
import { env } from '@/lib/env'
import { ApiError } from '@/lib/errorHandler'
import { buatHttp, type RequestOptions } from '@/shared/api/http'
import { currentToken, expireSession } from '@/shared/auth/session'
import {
  anggaranSchema,
  komponenSchema,
  ringkasanSchema,
  sekolahSchema,
  type AnggaranBaru,
  type KomponenMasukan,
} from './schema'

const request = buatHttp(env.MBG5_BASE_URL)

async function denganToken<T>(kirim: (token: string) => Promise<T>) {
  const token = currentToken()
  if (!token) throw new ApiError('Autentikasi diperlukan.', 401)

  try {
    return await kirim(token)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) expireSession(token)
    throw error
  }
}

export function requestMbg5<T extends ZodType>(options: RequestOptions<T>) {
  return denganToken((token) => request({ ...options, token }))
}

export function requestFileMbg5(path: string, signal: AbortSignal) {
  return denganToken((token) => request({ path, response: 'blob', signal, token }))
}

export function ambilRingkasan(signal: AbortSignal) {
  return requestMbg5({ path: '/home', schema: ringkasanSchema, signal })
}

export function ambilSekolah(signal: AbortSignal) {
  return requestMbg5({ path: '/sekolah', schema: sekolahSchema.array(), signal })
}

export function ambilDaftarAnggaran(signal: AbortSignal) {
  return requestMbg5({ path: '/anggaran', schema: anggaranSchema.array(), signal })
}

export function ambilAnggaran(id: string, signal: AbortSignal) {
  return requestMbg5({
    path: '/anggaran/' + encodeURIComponent(id),
    schema: anggaranSchema,
    signal,
  })
}

export function tambahAnggaran(body: AnggaranBaru, signal: AbortSignal) {
  return requestMbg5({ path: '/anggaran', method: 'POST', schema: anggaranSchema, body, signal })
}

function pathKomponen(anggaranId: string, komponenId?: string) {
  const daftar = '/anggaran/' + encodeURIComponent(anggaranId) + '/komponen'
  return komponenId ? daftar + '/' + encodeURIComponent(komponenId) : daftar
}

export function ambilDaftarKomponen(anggaranId: string, signal: AbortSignal) {
  return requestMbg5({ path: pathKomponen(anggaranId), schema: komponenSchema.array(), signal })
}

export function ambilKomponen(anggaranId: string, komponenId: string, signal: AbortSignal) {
  return requestMbg5({ path: pathKomponen(anggaranId, komponenId), schema: komponenSchema, signal })
}

export function simpanKomponen(
  anggaranId: string,
  komponenId: string | undefined,
  body: KomponenMasukan,
  signal: AbortSignal,
) {
  return requestMbg5({
    path: pathKomponen(anggaranId, komponenId),
    method: komponenId ? 'PUT' : 'POST',
    schema: komponenSchema,
    body,
    signal,
  })
}
