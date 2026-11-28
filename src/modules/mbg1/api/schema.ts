import { z } from 'zod'

const number = z.coerce.number()
const nullableNumber = z.number().nullable().optional()

function normalizeCode(value: unknown): unknown {
  return typeof value === 'string'
    ? value.trim().toLocaleUpperCase('id-ID').replace(/[\s-]+/g, '_')
    : value
}

const statusBahanValue = z.preprocess(
  normalizeCode,
  z.enum(['TERSEDIA', 'NONAKTIF']),
)
const statusResepValue = z.preprocess(
  normalizeCode,
  z.enum(['LAYAK', 'PERLU_REVISI', 'TIDAK_LAYAK', 'NONAKTIF']),
)
const statusMenuValue = z.preprocess(
  normalizeCode,
  z.enum([
    'DRAFT',
    'REVIEW',
    'DISETUJUI',
    'DITOLAK',
    'DIBATALKAN',
    'KEDALUWARSA',
  ]),
)
const waktuMakanValue = z.preprocess(
  normalizeCode,
  z.enum(['SARAPAN', 'MAKAN_SIANG']),
)

export const statusBahanSchema = z.enum(['TERSEDIA', 'NONAKTIF'])
export const kategoriBahanSchema = z.enum([
  'Karbohidrat',
  'Protein Hewani',
  'Protein Nabati',
  'Sayur',
  'Buah',
  'Lainnya',
])
export const statusResepSchema = z.enum([
  'LAYAK',
  'PERLU_REVISI',
  'TIDAK_LAYAK',
  'NONAKTIF',
])
export const statusMenuSchema = z.enum([
  'DRAFT',
  'REVIEW',
  'DISETUJUI',
  'DITOLAK',
  'DIBATALKAN',
  'KEDALUWARSA',
])
export const waktuMakanSchema = z.enum(['SARAPAN', 'MAKAN_SIANG'])

export const ringkasanSchema = z.object({
  jumlahBahanTersedia: number,
  jumlahResepLayak: number,
  jumlahMenuDisetujuiBulanBerjalan: number,
  rataRataBiayaPerPorsi: number,
})

/**
 * Nama properti mengikuti KelompokSasaranResponse di Backend.
 * Backend tidak mengirim rentang usia, melainkan kode dan batas target gizi.
 */
export const kelompokSasaranSchema = z.object({
  id: z.string(),
  kode: z.string(),
  nama: z.string(),
  targetKaloriMin: nullableNumber,
  targetKaloriMax: nullableNumber,
  targetProteinMin: nullableNumber,
  targetLemakMax: nullableNumber,
  targetKarbohidratMin: nullableNumber,
  targetKarbohidratMax: nullableNumber,
}).passthrough()

const bahanBakuResponseSchema = z.object({
  id: z.string(),
  nama: z.string(),
  kategori: z.string(),
  satuan: z.string(),
  hargaPerSatuan: number,
  kaloriPerSatuan: nullableNumber,
  proteinPerSatuan: nullableNumber,
  lemakPerSatuan: nullableNumber,
  karbohidratPerSatuan: nullableNumber,
  status: statusBahanValue,
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
  dapurId: z.string().nullish(),
}).passthrough()

/**
 * Adapter response Backend -> model tampilan Frontend.
 * Alias energi/protein/lemak/karbohidrat dipertahankan agar komponen UI
 * dapat menampilkan data dengan istilah yang sudah digunakan.
 */
export const bahanBakuSchema = bahanBakuResponseSchema.transform((item) => ({
  ...item,
  energi: item.kaloriPerSatuan ?? null,
  protein: item.proteinPerSatuan ?? null,
  lemak: item.lemakPerSatuan ?? null,
  karbohidrat: item.karbohidratPerSatuan ?? null,
}))

const resepBahanResponseSchema = z.object({
  id: z.string().nullish(),
  bahanId: z.string(),
  bahanNama: z.string(),
  satuan: z.string(),
  hargaPerSatuan: nullableNumber,
  jumlah: number,
  hargaTotal: nullableNumber,
  stokLayak: nullableNumber,
  kondisiStok: z.string().nullish(),
}).passthrough()

const resepResponseSchema = z.object({
  id: z.string(),
  kelompokSasaranId: z.string(),
  kelompokSasaranNama: z.string().nullish(),
  namaMenu: z.string(),
  waktuMakan: waktuMakanValue,
  deskripsi: z.string().nullish(),
  targetPorsi: number,
  kaloriPerPorsi: nullableNumber,
  proteinPerPorsi: nullableNumber,
  lemakPerPorsi: nullableNumber,
  karbohidratPerPorsi: nullableNumber,
  biayaPerPorsi: nullableNumber,
  status: statusResepValue,
  dipakaiMenuDisetujui: z.boolean().optional().default(false),
  dapurId: z.string().nullish(),
  dibuatOleh: z.string().nullish(),
  listOfResepBahan: z.array(resepBahanResponseSchema).default([]),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
}).passthrough()

/** Model tampilan resep menyertakan alias untuk menjaga komponen UI tetap ringkas. */
export const resepSchema = resepResponseSchema.transform((resep) => ({
  ...resep,
  namaKelompok: resep.kelompokSasaranNama ?? null,
  energi: resep.kaloriPerPorsi ?? null,
  protein: resep.proteinPerPorsi ?? null,
  lemak: resep.lemakPerPorsi ?? null,
  karbohidrat: resep.karbohidratPerPorsi ?? null,
  bahan: resep.listOfResepBahan.map((item) => ({
    ...item,
    bahanBakuId: item.bahanId,
    nama: item.bahanNama,
    subtotal: item.hargaTotal ?? 0,
  })),
}))

const menuSiklusResponseSchema = z.object({
  id: z.string(),
  kelompokSasaranId: z.string(),
  kelompokSasaranNama: z.string().nullish(),
  resepId: z.string(),
  resepNamaMenu: z.string().nullish(),
  resepWaktuMakan: z.string().nullish(),
  tanggal: z.string(),
  targetPenerima: number,
  biayaPerPorsi: nullableNumber,
  kaloriPerPorsi: nullableNumber,
  proteinPerPorsi: nullableNumber,
  lemakPerPorsi: nullableNumber,
  karbohidratPerPorsi: nullableNumber,
  totalBiayaHari: nullableNumber,
  status: statusMenuValue,
  dapurId: z.string().nullish(),
  sekolahId: z.string().nullish(),
  namaSekolah: z.string().nullish(),
  dibuatOleh: z.string().nullish(),
  disetujuiOleh: z.string().nullish(),
  listOfBahan: z.array(resepBahanResponseSchema).nullish(),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
}).passthrough()

export const menuSiklusSchema = menuSiklusResponseSchema.transform((menu) => {
  const nilaiGizi: Record<string, number> = {}
  if (menu.kaloriPerPorsi != null) nilaiGizi['Energi (kkal)'] = menu.kaloriPerPorsi
  if (menu.proteinPerPorsi != null) nilaiGizi['Protein (g)'] = menu.proteinPerPorsi
  if (menu.lemakPerPorsi != null) nilaiGizi['Lemak (g)'] = menu.lemakPerPorsi
  if (menu.karbohidratPerPorsi != null) nilaiGizi['Karbohidrat (g)'] = menu.karbohidratPerPorsi

  return {
    ...menu,
    namaKelompok: menu.kelompokSasaranNama ?? null,
    namaMenu: menu.resepNamaMenu ?? null,
    namaResep: menu.resepNamaMenu ?? null,
    totalBiaya: menu.totalBiayaHari ?? null,
    nilaiGizi: Object.keys(nilaiGizi).length ? nilaiGizi : null,
  }
})

export const rekapPenerimaSchema = z.object({
  sekolahId: z.string().nullish(),
  jumlahPenerimaAktif: z.number().nullable().optional(),
}).passthrough()

const sekolahResponseSchema = z.object({
  id: z.string(),
  namaSekolah: z.string(),
  jenjang: z.string().nullish(),
  statusMitra: z.string().nullish(),
}).passthrough()

export const sekolahSchema = sekolahResponseSchema.transform((sekolah) => ({
  ...sekolah,
  status: String(sekolah.statusMitra ?? '').trim().toLocaleUpperCase('id-ID').replace(/[\s-]+/g, '_'),
}))

const statistikResponseSchema = z.object({
  label: z.string(),
  jumlahMenu: number,
  rataRataBiayaPerPorsi: z.number().nullable().optional(),
  totalBiayaPerPorsi: z.number().nullable().optional(),
}).passthrough()

export const statistikSchema = statistikResponseSchema.transform((item) => ({
  ...item,
  rataRataBiaya: item.rataRataBiayaPerPorsi ?? null,
}))

export const sekolahTujuanSchema = z.object({
  id: z.string(),
  sekolahId: z.string(),
}).passthrough()

export const listSchema = <T extends z.ZodType>(item: T) =>
  z.preprocess(
    (value: unknown) => {
      if (Array.isArray(value)) return value

      if (value && typeof value === 'object') {
        const response = value as Record<string, unknown>

        if (Array.isArray(response.data)) {
          return response.data
        }

        if (Array.isArray(response.content)) {
          return response.content
        }
      }

      return value
    },
    z.array(item),
  )
export type KelompokSasaran = z.infer<typeof kelompokSasaranSchema>
export type BahanBaku = z.infer<typeof bahanBakuSchema>
export type Resep = z.infer<typeof resepSchema>
export type MenuSiklus = z.infer<typeof menuSiklusSchema>
export type Sekolah = z.infer<typeof sekolahSchema>
export type StatistikMenu = z.infer<typeof statistikSchema>
