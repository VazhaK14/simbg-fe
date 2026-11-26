import type { z } from 'zod'
import { env } from '@/lib/env'
import { ApiError } from '@/lib/errorHandler'
import { buatHttp } from '@/shared/api/http'
import { currentToken, expireSession } from '@/shared/auth/session'
import { MODULE_API_PATH } from '../const'
import {
  daftarSchema,
  daftarDapurSchema,
  daftarBahanBakuSchema,
  hasilSinkronisasiSchema,
  hasilUbahStokMinimumSchema,
  type statusBahanBakuSchema,
  homeSummarySchema,
  masaSimpanSchema,
  pemakaianSchema,
  type statusPemakaianSchema,
} from './schema'

const request = buatHttp(env.MBG4_BASE_URL)

async function mbg4Request<T extends z.ZodType>(options: Parameters<typeof request<T>>[0]) {
  const token = currentToken()
  if (!token) throw new ApiError('Autentikasi diperlukan.', 401)
  try {
    return await request({ ...options, token })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) expireSession(token)
    throw error
  }
}

export function fetchList(signal?: AbortSignal) {
  return mbg4Request({ path: MODULE_API_PATH, schema: daftarSchema, signal })
}

export function fetchHomeSummary(signal: AbortSignal) {
  return mbg4Request({ path: '/beranda', schema: homeSummarySchema, signal })
}

export function fetchMasaSimpan(signal: AbortSignal) {
  return mbg4Request({ path: '/persediaan/masa-simpan', schema: masaSimpanSchema, signal })
}

export function fetchPemakaian(
  status: z.infer<typeof statusPemakaianSchema> | undefined,
  signal: AbortSignal,
) {
  return mbg4Request({ path: '/pemakaian', schema: pemakaianSchema, query: { status }, signal })
}

export function fetchDapur(signal: AbortSignal) {
  return mbg4Request({ path: '/dapur', schema: daftarDapurSchema, signal })
}

export interface FilterBahanBaku {
  kategori?: string
  status?: z.infer<typeof statusBahanBakuSchema>
}

export function fetchBahanBaku(filter: FilterBahanBaku, signal: AbortSignal) {
  return mbg4Request({
    path: '/bahan',
    schema: daftarBahanBakuSchema,
    query: { ...filter },
    signal,
  })
}

export function sinkronkanDapur() {
  return mbg4Request({ path: '/dapur/sinkron', method: 'POST', schema: hasilSinkronisasiSchema })
}

export function sinkronkanBahanBaku() {
  return mbg4Request({ path: '/bahan/sinkron', method: 'POST', schema: hasilSinkronisasiSchema })
}

export function updateStokMinimum(id: string, stokMinimum: number) {
  return mbg4Request({
    path: `/bahan/${encodeURIComponent(id)}/stok-minimum`,
    method: 'PUT',
    body: { stokMinimum },
    schema: hasilUbahStokMinimumSchema,
  })
}
