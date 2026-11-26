import { z } from 'zod'

export const itemSchema = z.object({
  id: z.string(),
  nama: z.string(),
})

export const daftarSchema = itemSchema.array()

const metric = z
  .number()
  .int()
  .nonnegative()
  .nullish()
  .transform((value) => value ?? 0)
const homeMetrics = z.object({
  jumlahPemasokAktif: metric,
  jumlahPesananBerjalan: metric,
  jumlahPenerimaanHariIni: metric,
  jumlahBatchMendekatiKedaluwarsa: metric,
  jumlahBatchKedaluwarsa: metric,
  jumlahPemakaianDraft: metric,
})

export const homeSummarySchema = z
  .array(homeMetrics.nullable())
  .nullish()
  .transform((items) => homeMetrics.parse(items?.[0] ?? {}))

export const masaSimpanSchema = z.array(
  z.object({
    batchId: z.string(),
    namaDapur: z.string(),
    namaBahan: z.string(),
    kodeBatch: z.string(),
    tanggalMasuk: z.string(),
    tanggalKedaluwarsa: z.iso.date(),
    sisaHari: z.number().int(),
    stokTersedia: z.number(),
    statusMasaSimpan: z.enum(['AMAN', 'MENDEKATI_KEDALUWARSA', 'KEDALUWARSA', 'HABIS']),
  }),
)

export const statusPemakaianSchema = z.enum(['DRAFT', 'DIKONFIRMASI', 'DIBATALKAN'])

export const pemakaianSchema = z.array(
  z.object({
    id: z.string(),
    namaDapur: z.string(),
    namaMenu: z.string(),
    tanggalProduksi: z.iso.date(),
    jumlahPorsi: z.number().int(),
    status: statusPemakaianSchema,
    namaPembuat: z.string(),
  }),
)

export const daftarDapurSchema = itemSchema
  .extend({
    lokasi: z.string(),
    status: z.enum(['AKTIF', 'TIDAK_AKTIF']),
    updatedAt: z.iso.datetime({ local: true, offset: true }).nullish(),
  })
  .array()

export const statusBahanBakuSchema = z.enum(['AKTIF', 'NONAKTIF'])

export const stokMinimumSchema = z.number().nonnegative()

const bahanBakuSchema = itemSchema.extend({
  kategori: z.string(),
  satuan: z.string().min(1),
  status: statusBahanBakuSchema,
  stokMinimum: stokMinimumSchema,
})

export const daftarBahanBakuSchema = bahanBakuSchema.array()

export const hasilUbahStokMinimumSchema = z.tuple([bahanBakuSchema]).transform(([bahan]) => bahan)

export const hasilSinkronisasiSchema = z
  .tuple([
    z.object({
      jumlahDitambahkan: z.number().int().nonnegative(),
      jumlahDiperbarui: z.number().int().nonnegative(),
      waktuSinkron: z.iso.datetime({ offset: true }),
    }),
  ])
  .transform(([hasil]) => hasil)

export type BahanBaku = z.infer<typeof bahanBakuSchema>
export type HasilSinkronisasi = z.infer<typeof hasilSinkronisasiSchema>
