import { z } from 'zod'
import { env } from '@/lib/env'
import { ApiError } from '@/lib/errorHandler'
import { buatHttp } from '@/shared/api/http'
import { currentToken, expireSession } from '@/shared/auth/session'
import { MODULE_API_PATH } from '../const'
import {
  daftarSchema,
  daftarDapurSchema,
  daftarBahanBakuSchema,
  daftarPemasokSchema,
  detailPemasokSchema,
  hasilSinkronisasiSchema,
  hasilTambahPemasokSchema,
  hasilUbahStokMinimumSchema,
  type statusBahanBakuSchema,
  homeSummarySchema,
  masaSimpanSchema,
  pemakaianSchema,
  type PemasokPayload,
  type statusPemakaianSchema,
  type statusPemasokSchema,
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

export function fetchPemasok(
  filter: { search?: string; status?: z.infer<typeof statusPemasokSchema> },
  signal: AbortSignal,
) {
  return mbg4Request({ path: '/pemasok', query: filter, schema: daftarPemasokSchema, signal })
}

export function fetchDetailPemasok(id: string, signal: AbortSignal) {
  return mbg4Request({
    path: `/pemasok/${encodeURIComponent(id)}`,
    schema: detailPemasokSchema,
    signal,
  })
}

export function tambahPemasok(body: PemasokPayload) {
  return mbg4Request({
    path: '/pemasok/create',
    method: 'POST',
    body,
    schema: hasilTambahPemasokSchema,
  })
}

export function ubahPemasok(id: string, body: PemasokPayload) {
  return mbg4Request({
    path: `/pemasok/${encodeURIComponent(id)}/update`,
    method: 'PUT',
    body: { id, ...body },
    schema: z.unknown(),
  })
}

export function nonaktifkanPemasok(id: string) {
  return mbg4Request({
    path: `/pemasok/${encodeURIComponent(id)}/deactivate`,
    method: 'DELETE',
    schema: z.unknown(),
  })
}
