import { z } from 'zod'
import { env } from '@/lib/env'
import { ambilToken } from '@/modules/profile/session'
import { requestMbg1 } from './client'

const n = z.number().nullish()

/** Base URL boleh berakhiran /api (.env tim) atau tidak; awalan /api tidak boleh dobel. */
const endpoint = (path: string) => (/\/api\/?$/.test(env.MBG1_BASE_URL) ? path : `/api${path}`)

export const kelompokFormSchema = z.object({
  id: z.string(), nama: z.string(),
  targetKaloriMin: n, targetKaloriMax: n, targetProteinMin: n,
  targetLemakMax: n, targetKarbohidratMin: n, targetKarbohidratMax: n,
}).passthrough()

export const bahanFormSchema = z.object({
  id: z.string(), nama: z.string(), satuan: z.string(),
  hargaPerSatuan: z.number(), status: z.string(), dapurId: z.string().nullish(),
  kaloriPerSatuan: n, proteinPerSatuan: n, lemakPerSatuan: n, karbohidratPerSatuan: n,
}).passthrough()

export const resepFormSchema = z.object({
  id: z.string(),
  kelompokSasaranId: z.string().nullish(),
  namaMenu: z.string(),
  waktuMakan: z.string(),
  deskripsi: z.string().nullish(),
  targetPorsi: z.number(),
  dapurId: z.string().nullish(),
  listOfResepBahan: z.array(z.object({
    bahanId: z.string(), bahanNama: z.string(), satuan: z.string(),
    hargaPerSatuan: z.number(), jumlah: z.number(),
  }).passthrough()).nullish(),
}).passthrough()

export type KelompokForm = z.infer<typeof kelompokFormSchema>
export type BahanForm = z.infer<typeof bahanFormSchema>
export type ResepForm = z.infer<typeof resepFormSchema>
export interface ItemBody { bahanId: string; jumlah: number }

export const ambilKelompokForm = () =>
  requestMbg1({ path: endpoint('/kelompok'), schema: z.array(kelompokFormSchema) })
export const ambilBahanForm = () =>
  requestMbg1({ path: endpoint('/bahan-baku'), schema: z.array(bahanFormSchema) })
export const ambilResepForm = (id: string) =>
  requestMbg1({ path: endpoint(`/resep/${encodeURIComponent(id)}`), schema: resepFormSchema })

export const buatResepForm = (body: {
  kelompokSasaranId: string; namaMenu: string; waktuMakan: string
  deskripsi: string; targetPorsi: number; items: ItemBody[]; dapurId?: string
}) => requestMbg1({ path: endpoint('/resep/create'), schema: resepFormSchema, method: 'POST', body })

export const ubahResepForm = (body: {
  id: string; namaMenu: string; waktuMakan: string; deskripsi: string; targetPorsi: number
}) => requestMbg1({ path: endpoint('/resep/update'), schema: resepFormSchema, method: 'PUT', body })

export const ubahBahanResepForm = (body: { id: string; items: ItemBody[] }) =>
  requestMbg1({ path: endpoint('/resep/update-bahan'), schema: resepFormSchema, method: 'PUT', body })

export interface DapurOpsi { id: string; namaDapur: string; status?: string | null }

/**
 * GET /api/dapur SIMBG3. Di server deploy endpoint ini menjawab 401 tanpa login,
 * jadi token sesi ikut dikirim bila ada.
 * Menerima array langsung maupun envelope { data: [...] }.
 */
export async function ambilDapur(): Promise<DapurOpsi[]> {
  const base = env.MBG3_BASE_URL.replace(/\/+$/, '').replace(/\/api$/, '')
  const token = await ambilToken() // aman untuk versi sinkron maupun asinkron

  let res: Response
  try {
    res = await fetch(`${base}/api/dapur`, {
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
  } catch {
    throw new Error('Daftar dapur tidak dapat dimuat karena SIMBG3 tidak dapat dihubungi.')
  }
  const payload: unknown = await res.json().catch(() => null)
  if (!res.ok) {
    const pesan = payload && typeof payload === 'object' && 'message' in payload ? String((payload as { message: unknown }).message) : ''
    throw new Error(pesan || 'Daftar dapur tidak dapat dimuat.')
  }
  const daftar = Array.isArray(payload) ? payload : (payload as { data?: unknown } | null)?.data
  if (!Array.isArray(daftar)) throw new Error('Format daftar dapur dari SIMBG3 tidak sesuai.')
  return daftar
    .filter((d): d is DapurOpsi => !!d && typeof d.id === 'string' && typeof d.namaDapur === 'string')
    .filter((d) => !/nonaktif|tidak\s*aktif/i.test(d.status ?? ''))
}