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

const statusMasaSimpanSchema = z.enum(['AMAN', 'MENDEKATI_KEDALUWARSA', 'KEDALUWARSA', 'HABIS'])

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
    statusMasaSimpan: statusMasaSimpanSchema,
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

export const statusPemasokSchema = z.enum(['AKTIF', 'TIDAK_AKTIF'])

const pemasokSchema = itemSchema.extend({
  alamat: z.string(),
  telepon: z.string(),
  email: z.string().nullish(),
  status: statusPemasokSchema,
})

export const daftarPemasokSchema = pemasokSchema.array()
export const hasilTambahPemasokSchema = z.tuple([pemasokSchema]).transform(([pemasok]) => pemasok)

export const statusPesananSchema = z.enum([
  'DIPESAN',
  'SEBAGIAN_DITERIMA',
  'SELESAI',
  'DITUTUP',
  'DIBATALKAN',
])

export const detailPemasokSchema = z
  .tuple([
    z.object({
      pemasok: pemasokSchema,
      historiPesanan: z.array(
        z.object({
          id: z.string(),
          dapur: z.object({ nama: z.string() }),
          tanggalPesan: z.iso.date(),
          totalPesanan: z.number(),
          status: statusPesananSchema,
        }),
      ),
    }),
  ])
  .transform(([detail]) => detail)

export const pemasokFormSchema = z.object({
  nama: z.string().trim().min(1, 'Nama pemasok wajib diisi.'),
  alamat: z.string().trim().min(1, 'Alamat wajib diisi.'),
  telepon: z.string().trim().min(1, 'Telepon wajib diisi.'),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || z.email().safeParse(value).success,
      'Format email tidak valid.',
    )
    .transform((value) => value || null),
})

export type Pemasok = z.infer<typeof pemasokSchema>
export type PemasokFormValues = z.input<typeof pemasokFormSchema>
export type PemasokPayload = z.output<typeof pemasokFormSchema>

const bahanIdentitasSchema = itemSchema.extend({ satuan: z.string() })
const tanggalWaktuLokal = z.iso.datetime({ local: true, offset: true })
const penerimaanSchema = z.object({
  id: z.string(),
  pesananId: z.string(),
  namaPemasok: z.string(),
  namaDapur: z.string(),
  tanggalTerima: tanggalWaktuLokal,
  nomorDokumen: z.string().nullish(),
  catatan: z.string().nullish(),
  jumlahJenisDiterima: z.number().int().nonnegative(),
})

export const daftarPenerimaanSchema = penerimaanSchema.array()
export const hasilCatatPenerimaanSchema = z.tuple([penerimaanSchema]).transform(([hasil]) => hasil)

export const detailPenerimaanSchema = z
  .tuple([
    z.object({
      penerimaan: penerimaanSchema,
      detailPenerimaan: z.array(
        z.object({
          id: z.string(),
          bahanBaku: bahanIdentitasSchema,
          jumlahDiterima: z.number(),
          jumlahDitolak: z.number(),
          alasanPenolakan: z.string().nullish(),
          kodeBatch: z.string().nullish(),
          tanggalKadaluarsa: z.iso.date().nullish(),
          batchId: z.string().nullish(),
        }),
      ),
    }),
  ])
  .transform(([detail]) => detail)

const pesananPenerimaanSchema = z.object({
  id: z.string(),
  pemasok: itemSchema,
  dapur: itemSchema,
  tanggalPesan: z.iso.date(),
  status: statusPesananSchema,
})

const ringkasanPesananSchema = pesananPenerimaanSchema.extend({
  estimasiTiba: z.iso.date(),
  totalPesanan: z.number().int().nonnegative(),
  catatan: z.string().nullish(),
})

const barisPesananSchema = z.object({
  id: z.string(),
  bahanBaku: bahanIdentitasSchema,
  jumlahDipesan: z.number(),
  jumlahDiterima: z.number(),
  sisaJumlah: z.number(),
})

export const daftarPesananSchema = ringkasanPesananSchema.array()
export const hasilTambahPesananSchema = z
  .tuple([itemSchema.pick({ id: true })])
  .transform(([pesanan]) => pesanan)

export const detailPesananSchema = z
  .tuple([
    z.object({
      pesanan: ringkasanPesananSchema,
      detailPesanan: barisPesananSchema
        .extend({
          hargaSatuan: z.number().int().nonnegative(),
          subtotal: z.number().int().nonnegative(),
        })
        .array(),
      penerimaan: penerimaanSchema.array(),
    }),
  ])
  .transform(([detail]) => detail)

export type DetailPesanan = z.output<typeof detailPesananSchema>
export type StatusPesanan = z.infer<typeof statusPesananSchema>

export const pilihanPesananSchema = pesananPenerimaanSchema.array()
export const pesananUntukPenerimaanSchema = z
  .tuple([
    z.object({
      pesanan: pesananPenerimaanSchema,
      detailPesanan: barisPesananSchema.array(),
    }),
  ])
  .transform(([detail]) => detail)

export const detailPersediaanSchema = z
  .tuple([
    z.object({
      persediaan: z.object({
        dapurId: z.string(),
        bahanBakuId: z.string(),
        namaDapur: z.string(),
        namaBahan: z.string(),
        satuan: z.string(),
        totalStokTersedia: z.number(),
        stokMinimum: z.number(),
        kondisiStok: z.enum(['AMAN', 'STOK_RENDAH']),
      }),
      batch: z.array(
        z.object({
          id: z.string(),
          kodeBatch: z.string(),
          tanggalMasuk: tanggalWaktuLokal,
          tanggalKadaluarsa: z.iso.date(),
          stokAwal: z.number(),
          stokTersedia: z.number(),
          statusMasaSimpan: statusMasaSimpanSchema,
        }),
      ),
    }),
  ])
  .transform(([detail]) => detail)

export type PesananUntukPenerimaan = z.output<typeof pesananUntukPenerimaanSchema>
