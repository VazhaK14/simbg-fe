import { z } from 'zod'
import { env } from '@/lib/env'
import { ApiError } from '@/lib/errorHandler'
import { buatHttp } from '@/shared/api/http'
import { currentToken, expireSession } from '@/shared/auth/session'
import {
  daftarDapurSchema,
  daftarBahanBakuSchema,
  daftarPemasokSchema,
  daftarPenerimaanSchema,
  daftarMutasiSchema,
  daftarPersediaanSchema,
  detailBatchKedaluwarsaSchema,
  detailPemakaianSchema,
  hasilPenyesuaianSchema,
  type jenisMutasiSchema,
  type alasanMutasiSchema,
  type kondisiStokSchema,
  daftarPesananSchema,
  detailPesananSchema,
  hasilTambahPesananSchema,
  type StatusPesanan,
  detailPemasokSchema,
  detailPenerimaanSchema,
  detailPersediaanSchema,
  hasilCatatPenerimaanSchema,
  hasilSinkronisasiSchema,
  hasilTambahPemasokSchema,
  hasilUbahStokMinimumSchema,
  type statusBahanBakuSchema,
  homeSummarySchema,
  masaSimpanSchema,
  menuTersediaSchema,
  pemakaianSchema,
  type PemasokPayload,
  pesananUntukPenerimaanSchema,
  pilihanPesananSchema,
  type statusPemakaianSchema,
  type statusPemasokSchema,
} from './schema'
import type { CreatePesananPayload, PesananPayload } from '../pesanan'
import type { CatatPenerimaanPayload } from '../penerimaanForm'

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

function mbg4Page<T extends z.ZodType>(
  path: string,
  items: T,
  page: number,
  signal: AbortSignal,
  filter = {},
) {
  return mbg4Request({
    path,
    schema: z.object({
      items,
      page: z.number().int().positive(),
      pageSize: z.literal(10),
      totalItems: z.number().int().nonnegative(),
      totalPages: z.number().int().nonnegative(),
    }),
    query: { ...filter, page },
    signal,
  })
}

export function fetchDapurPage(page: number, signal: AbortSignal) {
  return mbg4Page('/dapur', daftarDapurSchema, page, signal)
}

export function fetchBahanBakuPage(filter: FilterBahanBaku, page: number, signal: AbortSignal) {
  return mbg4Page('/bahan', daftarBahanBakuSchema, page, signal, filter)
}

export function fetchBahanCategories(signal: AbortSignal) {
  return mbg4Request({ path: '/bahan/kategori', schema: z.string().array(), signal })
}

export function fetchPemasokPage(filter: FilterPemasok, page: number, signal: AbortSignal) {
  return mbg4Page('/pemasok', daftarPemasokSchema, page, signal, filter)
}

export function fetchPesananPage(filter: FilterPesanan, page: number, signal: AbortSignal) {
  return mbg4Page('/pesanan', daftarPesananSchema, page, signal, filter)
}

export function fetchPenerimaanPage(filter: FilterPenerimaan, page: number, signal: AbortSignal) {
  return mbg4Page('/penerimaan', daftarPenerimaanSchema, page, signal, filter)
}

export function fetchPersediaanPage(filter: FilterPersediaan, page: number, signal: AbortSignal) {
  return mbg4Page('/persediaan', daftarPersediaanSchema, page, signal, filter)
}

export async function fetchPersediaanFilterOptions(signal: AbortSignal) {
  const [options] = await mbg4Request({
    path: '/persediaan/filter-options',
    schema: z.tuple([
      z.object({
        dapur: z.object({ id: z.string(), nama: z.string() }).array(),
        kategori: z.string().array(),
      }),
    ]),
    signal,
  })
  return options
}

export function fetchMasaSimpanPage(page: number, signal: AbortSignal) {
  return mbg4Page('/persediaan/masa-simpan', masaSimpanSchema, page, signal)
}

export function fetchMutasiPage(filter: FilterMutasi, page: number, signal: AbortSignal) {
  return mbg4Page('/mutasi', daftarMutasiSchema, page, signal, filter)
}

export function fetchPemakaianPage(filter: FilterPemakaian, page: number, signal: AbortSignal) {
  return mbg4Page('/pemakaian', pemakaianSchema, page, signal, filter)
}

export function fetchHomeSummary(signal: AbortSignal) {
  return mbg4Request({ path: '/beranda', schema: homeSummarySchema, signal })
}

export interface FilterPemakaian {
  status?: z.infer<typeof statusPemakaianSchema>
  tanggalMulai?: string
  tanggalSelesai?: string
}

export function fetchDapur(signal: AbortSignal, status?: 'AKTIF') {
  return mbg4Request({ path: '/dapur', schema: daftarDapurSchema, query: { status }, signal })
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

interface FilterPemasok {
  search?: string
  status?: z.infer<typeof statusPemasokSchema>
}

export function fetchPemasok(filter: FilterPemasok, signal: AbortSignal) {
  return mbg4Request({
    path: '/pemasok',
    query: { ...filter },
    schema: daftarPemasokSchema,
    signal,
  })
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

export interface FilterPenerimaan {
  pemasokId?: string
  dapurId?: string
  tanggalMulai?: string
  tanggalSelesai?: string
}

export function fetchDetailPenerimaan(id: string, signal: AbortSignal) {
  return mbg4Request({
    path: `/penerimaan/${encodeURIComponent(id)}`,
    schema: detailPenerimaanSchema,
    signal,
  })
}

export async function fetchPilihanPesanan(signal: AbortSignal) {
  const eligible = ['DIPESAN', 'SEBAGIAN_DITERIMA']
  const groups = await Promise.all(
    eligible.map((status) =>
      mbg4Request({ path: '/pesanan', schema: pilihanPesananSchema, query: { status }, signal }),
    ),
  )
  return groups.flat().filter(({ status }) => eligible.includes(status))
}

export function fetchPesananUntukPenerimaan(id: string, signal: AbortSignal) {
  return mbg4Request({
    path: `/pesanan/${encodeURIComponent(id)}`,
    schema: pesananUntukPenerimaanSchema,
    signal,
  })
}

export function catatPenerimaan(body: CatatPenerimaanPayload) {
  return mbg4Request({
    path: '/penerimaan/create',
    method: 'POST',
    schema: hasilCatatPenerimaanSchema,
    body,
  })
}

export function fetchDetailPersediaan(dapurId: string, bahanId: string, signal: AbortSignal) {
  return mbg4Request({
    path: `/persediaan/${encodeURIComponent(dapurId)}/${encodeURIComponent(bahanId)}`,
    schema: detailPersediaanSchema,
    signal,
  })
}

export interface FilterPesanan extends FilterPenerimaan {
  search?: string
  status?: StatusPesanan
}

export function fetchDetailPesanan(id: string, signal: AbortSignal) {
  return mbg4Request({
    path: `/pesanan/${encodeURIComponent(id)}`,
    schema: detailPesananSchema,
    signal,
  })
}

export function tambahPesanan(body: CreatePesananPayload) {
  return mbg4Request({
    path: '/pesanan/create',
    method: 'POST',
    body,
    schema: hasilTambahPesananSchema,
  })
}

export function ubahPesanan(id: string, body: PesananPayload) {
  return mbg4Request({
    path: `/pesanan/${encodeURIComponent(id)}/update`,
    method: 'PUT',
    body,
    schema: z.unknown(),
  })
}

export function batalkanPesanan(id: string) {
  return mbg4Request({
    path: `/pesanan/${encodeURIComponent(id)}/cancel`,
    method: 'DELETE',
    schema: z.unknown(),
  })
}

export function tutupPesanan(id: string) {
  return mbg4Request({
    path: `/pesanan/${encodeURIComponent(id)}/close`,
    method: 'PUT',
    schema: z.unknown(),
  })
}

export interface FilterPersediaan {
  dapurId?: string
  kategori?: string
  kondisi?: z.infer<typeof kondisiStokSchema>
}

export function fetchPersediaan(filter: FilterPersediaan, signal: AbortSignal) {
  return mbg4Request({
    path: '/persediaan',
    schema: daftarPersediaanSchema,
    query: { ...filter },
    signal,
  })
}

export interface FilterMutasi {
  jenis?: z.infer<typeof jenisMutasiSchema>
  alasan?: z.infer<typeof alasanMutasiSchema>
}

export interface PenyesuaianStokPayload {
  dapurId: string
  bahanId: string
  batchId: string
  jenisPenyesuaian: z.infer<typeof jenisMutasiSchema>
  jumlah: number
  keterangan: string
}

export function catatPenyesuaian(body: PenyesuaianStokPayload) {
  return mbg4Request({
    path: '/mutasi/adjustment',
    method: 'POST',
    schema: hasilPenyesuaianSchema,
    body,
  })
}

function batchKedaluwarsaPath(id: string) {
  return `/persediaan/batch/${encodeURIComponent(id)}/expired`
}

export function fetchBatchKedaluwarsa(id: string, signal: AbortSignal) {
  return mbg4Request({
    path: batchKedaluwarsaPath(id),
    schema: detailBatchKedaluwarsaSchema,
    signal,
  })
}

export function keluarkanStokKedaluwarsa(
  id: string,
  body: { jumlahKeluar: number; keterangan: string | null },
) {
  return mbg4Request({ path: batchKedaluwarsaPath(id), method: 'PUT', schema: z.unknown(), body })
}

export function fetchDetailPemakaian(id: string, signal: AbortSignal) {
  return mbg4Request({
    path: `/pemakaian/${encodeURIComponent(id)}`,
    schema: detailPemakaianSchema,
    signal,
  })
}

export function fetchMenuTersedia(
  tanggal: string,
  dapurId: string | undefined,
  signal: AbortSignal,
) {
  return mbg4Request({
    path: '/pemakaian/menu-tersedia',
    schema: menuTersediaSchema,
    query: { tanggal, dapurId },
    signal,
  })
}

export function catatPemakaian(
  body: { menuSiklusId: string; jumlahPorsi: number },
  dapurId?: string,
) {
  return mbg4Request({
    path: '/pemakaian/create',
    method: 'POST',
    schema: detailPemakaianSchema,
    query: { dapurId },
    body,
  })
}

export function konfirmasiPemakaian(id: string, detail: { id: string; jumlahDipakai: number }[]) {
  return mbg4Request({
    path: `/pemakaian/${encodeURIComponent(id)}/konfirmasi`,
    method: 'PUT',
    schema: detailPemakaianSchema,
    body: { detail },
  })
}

export function batalkanPemakaian(id: string, alasan: string) {
  return mbg4Request({
    path: '/pemakaian/batalkan',
    method: 'PUT',
    schema: detailPemakaianSchema,
    body: { id, alasan },
  })
}
