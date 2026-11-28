import { z } from 'zod'
import { requestMbg1 } from './client'
import {
  ringkasanSchema,
  kelompokSasaranSchema,
  bahanBakuSchema,
  resepSchema,
  menuSiklusSchema,
  sekolahSchema,
  statistikSchema,
  listSchema,
  rekapPenerimaSchema,
  sekolahTujuanSchema,
} from './schema'

const bahanList = listSchema(bahanBakuSchema)
const resepList = listSchema(resepSchema)
const menuList = listSchema(menuSiklusSchema)
const kelompokList = listSchema(kelompokSasaranSchema)
const sekolahList = listSchema(sekolahSchema)
const statistikList = listSchema(statistikSchema)

type RecordBody = Record<string, unknown>

function asRecord(body: unknown): RecordBody {
  return body && typeof body === 'object' ? body as RecordBody : {}
}

function backendWaktuMakan(value: unknown): string {
  const normalized = String(value ?? '').trim().toLocaleUpperCase('id-ID')
  if (normalized === 'SARAPAN') return 'Sarapan'
  if (normalized === 'MAKAN_SIANG' || normalized === 'MAKAN SIANG') return 'Makan Siang'
  return String(value ?? '')
}

function bahanPayload(body: unknown, id?: string): RecordBody {
  const source = asRecord(body)
  return {
    ...(id ? { id } : {}),
    nama: source.nama,
    kategori: source.kategori,
    satuan: source.satuan,
    hargaPerSatuan: Number(source.hargaPerSatuan),
    kaloriPerSatuan: source.kaloriPerSatuan ?? source.energi ?? null,
    proteinPerSatuan: source.proteinPerSatuan ?? source.protein ?? null,
    lemakPerSatuan: source.lemakPerSatuan ?? source.lemak ?? null,
    karbohidratPerSatuan: source.karbohidratPerSatuan ?? source.karbohidrat ?? null,
    ...(source.dapurId ? { dapurId: source.dapurId } : {}),
  }
}

function resepItems(body: unknown) {
  const source = asRecord(body)
  const items = Array.isArray(source.items)
    ? source.items
    : Array.isArray(source.bahan)
      ? source.bahan
      : []

  return items.map((entry) => {
    const item = asRecord(entry)
    return {
      bahanId: item.bahanId ?? item.bahanBakuId,
      jumlah: Number(item.jumlah),
    }
  })
}

export const ambilRingkasan = (signal?: AbortSignal) =>
  requestMbg1({ path: '/', schema: ringkasanSchema, signal })

export const ambilKelompokSasaran = (signal?: AbortSignal) =>
  requestMbg1({ path: '/api/kelompok', schema: kelompokList, signal })

export const ambilBahanBaku = (
  query?: Record<string, string | number | undefined>,
  signal?: AbortSignal,
) => requestMbg1({ path: '/api/bahan-baku', schema: bahanList, query, signal })

export const ambilDetailBahan = (id: string, signal?: AbortSignal) =>
  requestMbg1({ path: `/api/bahan-baku/${encodeURIComponent(id)}`, schema: bahanBakuSchema, signal })

export const simpanBahan = (body: unknown, id?: string) =>
  requestMbg1({
    path: id ? '/api/bahan-baku/update' : '/api/bahan-baku/create',
    schema: bahanBakuSchema,
    method: id ? 'PUT' : 'POST',
    body: bahanPayload(body, id),
  })

export const nonaktifkanBahan = (id: string) =>
  requestMbg1({
    path: `/api/bahan-baku/${encodeURIComponent(id)}/delete`,
    schema: z.unknown(),
    method: 'DELETE',
  })

export const ambilResep = (
  query?: Record<string, string | number | undefined>,
  signal?: AbortSignal,
) => requestMbg1({ path: '/api/resep', schema: resepList, query, signal })

export const ambilDetailResep = (id: string, signal?: AbortSignal) =>
  requestMbg1({ path: `/api/resep/${encodeURIComponent(id)}`, schema: resepSchema, signal })

export const simpanResep = (body: unknown, id?: string) => {
  const source = asRecord(body)
  const common = {
    namaMenu: source.namaMenu,
    waktuMakan: backendWaktuMakan(source.waktuMakan),
    deskripsi: source.deskripsi,
    targetPorsi: Number(source.targetPorsi),
  }

  if (id) {
    return requestMbg1({
      path: '/api/resep/update',
      schema: resepSchema,
      method: 'PUT',
      body: { id, ...common },
    })
  }

  return requestMbg1({
    path: '/api/resep/create',
    schema: resepSchema,
    method: 'POST',
    body: {
      kelompokSasaranId: source.kelompokSasaranId,
      ...common,
      items: resepItems(source),
      ...(source.dapurId ? { dapurId: source.dapurId } : {}),
    },
  })
}

export const simpanKomposisiResep = (id: string, body: unknown) =>
  requestMbg1({
    path: '/api/resep/update-bahan',
    schema: resepSchema,
    method: 'PUT',
    body: { id, items: resepItems(body) },
  })

export const nonaktifkanResep = (id: string) =>
  requestMbg1({
    path: `/api/resep/${encodeURIComponent(id)}/delete`,
    schema: z.unknown(),
    method: 'DELETE',
  })

export const ambilMenuSiklus = (
  query?: Record<string, string | number | undefined>,
  signal?: AbortSignal,
) => requestMbg1({ path: '/api/menu', schema: menuList, query, signal })

export const ambilDetailMenu = (id: string, signal?: AbortSignal) =>
  requestMbg1({ path: `/api/menu/${encodeURIComponent(id)}`, schema: menuSiklusSchema, signal })

export const simpanMenu = (body: unknown) => {
  const source = asRecord(body)
  return requestMbg1({
    path: '/api/menu/create',
    schema: menuSiklusSchema,
    method: 'POST',
    body: {
      kelompokSasaranId: source.kelompokSasaranId,
      resepId: source.resepId,
      tanggal: source.tanggal,
      targetPenerima: Number(source.targetPenerima),
      ...(source.dapurId ? { dapurId: source.dapurId } : {}),
      ...(source.sekolahId ? { sekolahId: source.sekolahId } : {}),
    },
  })
}

export const aksiMenu = (
  id: string,
  aksi: 'ajukan' | 'setujui' | 'tolak' | 'batalkan',
) => {
  if (aksi === 'ajukan') {
    return requestMbg1({
      path: '/api/menu/ajukan',
      schema: menuSiklusSchema,
      method: 'PUT',
      body: { id },
    })
  }

  if (aksi === 'setujui' || aksi === 'tolak') {
    return requestMbg1({
      path: '/api/menu/review',
      schema: menuSiklusSchema,
      method: 'PUT',
      body: { id, keputusan: aksi === 'setujui' ? 'Setujui' : 'Tolak' },
    })
  }

  return requestMbg1({
    path: `/api/menu/${encodeURIComponent(id)}/delete`,
    schema: z.unknown(),
    method: 'DELETE',
  })
}

export const ambilSekolah = (
  query?: Record<string, string | number | undefined>,
  signal?: AbortSignal,
) => requestMbg1({ path: '/api/menu/sekolah', schema: sekolahList, query, signal })

export const ambilRekapPenerima = (sekolahId: string, signal?: AbortSignal) =>
  requestMbg1({
    path: `/api/menu/sekolah/${encodeURIComponent(sekolahId)}/rekap-penerima`,
    schema: rekapPenerimaSchema,
    signal,
  })

export const aturSekolahTujuan = (id: string, sekolahId: string) =>
  requestMbg1({
    path: `/api/menu/${encodeURIComponent(id)}/sekolah-tujuan`,
    schema: sekolahTujuanSchema,
    method: 'PUT',
    body: { sekolahId },
  })

export const ambilStatistik = (
  query: Record<string, string | number | undefined>,
  signal?: AbortSignal,
) => {
  const rawPeriod = String(query.period ?? query.periode ?? 'BULANAN').toLocaleUpperCase('id-ID')
  const period = rawPeriod.startsWith('KUARTAL') ? 'kuartalan' : 'bulanan'
  const year = query.year ?? query.tahun

  return requestMbg1({
    path: '/api/menu/statistik',
    schema: statistikList,
    query: { period, year },
    signal,
  })
}
