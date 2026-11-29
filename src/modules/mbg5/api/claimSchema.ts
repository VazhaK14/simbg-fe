import { z } from 'zod'
import { basisTarifSchema } from './schema'

export const statusKlaimSchema = z.enum(['DIAJUKAN', 'DISETUJUI', 'DITOLAK', 'DIBATALKAN'])

export const buktiPengeluaranSchema = z.object({
  id: z.string(),
  claimItemId: z.string(),
  namaFile: z.string(),
  fileUrl: z.string(),
  tipeFile: z.string(),
  uploadedBy: z.string(),
  createdAt: z.string(),
})

export const itemKlaimSchema = z.object({
  id: z.string(),
  claimId: z.string(),
  budgetComponentId: z.string(),
  componentName: z.string(),
  rateBasis: basisTarifSchema,
  maxRate: z.number(),
  description: z.string(),
  quantity: z.number(),
  unitPrice: z.number(),
  amount: z.number(),
  pesananId: z.string().nullish(),
  buktiPengeluaran: buktiPengeluaranSchema.array(),
})

export const klaimSchema = z.object({
  id: z.string(),
  anggaranId: z.string(),
  claimDate: z.iso.date(),
  totalClaim: z.number(),
  status: statusKlaimSchema,
  description: z.string().nullish(),
  dapurId: z.string().nullish(),
  submittedAt: z.string().nullish(),
  submittedBy: z.string().nullish(),
  approvedAt: z.string().nullish(),
  approvedBy: z.string().nullish(),
  rejectedBy: z.string().nullish(),
  rejectedReason: z.string().nullish(),
  rejectionCount: z.number().int(),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
  claimItems: itemKlaimSchema.array(),
})

export const pesananSchema = z.object({
  id: z.string(),
  dapurId: z.string(),
  pemasok: z.object({ id: z.string(), nama: z.string() }),
  tanggalPesanan: z.iso.date(),
  status: z.enum(['SELESAI', 'DITUTUP']),
  totalNilaiDiterima: z.number(),
  claimItemId: z.string().nullish(),
  detail: z.array(
    z.object({
      id: z.string(),
      bahanBakuId: z.string(),
      namaBahan: z.string(),
      jumlahDiterima: z.number(),
      hargaSatuan: z.number(),
      nilaiDiterima: z.number(),
    }),
  ),
})

export type StatusKlaim = z.infer<typeof statusKlaimSchema>
export type BuktiPengeluaran = z.infer<typeof buktiPengeluaranSchema>
export type ItemKlaim = z.infer<typeof itemKlaimSchema>
export type Klaim = z.infer<typeof klaimSchema>
export type Pesanan = z.infer<typeof pesananSchema>

export type ItemKlaimMasukan = Pick<
  ItemKlaim,
  'budgetComponentId' | 'description' | 'quantity' | 'unitPrice'
> & { pesananId?: string }

export interface KlaimMasukan {
  claimDate: string
  description?: string
}

export interface KlaimBaru extends KlaimMasukan {
  anggaranId: string
  dapurId?: string
  claimItems: ItemKlaimMasukan[]
}
