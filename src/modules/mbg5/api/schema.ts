import { z } from 'zod'

export const ringkasanSchema = z.object({
  jumlahSekolah: z.number(),
  totalAnggaran: z.number(),
  jumlahInvoice: z.number(),
  totalNominalInvoice: z.number(),
})

export const sekolahSchema = z.object({
  id: z.string(),
  namaSekolah: z.string(),
  jenjang: z.string().nullish(),
  alamat: z.string().nullish(),
})

export const statusAnggaranSchema = z.enum(['AKTIF', 'NONAKTIF'])
export const basisTarifSchema = z.enum(['PER_PORSI', 'PER_HARI', 'TOTAL'])

export const anggaranSchema = z.object({
  sekolahId: z.string(),
  startPeriod: z.iso.date(),
  endPeriod: z.iso.date(),
  totalAnggaran: z.number(),
  status: statusAnggaranSchema,
  description: z.string().nullish(),
  id: z.string(),
  namaSekolah: z.string().nullish(),
  totalAllocated: z.number(),
  remainingAmount: z.number(),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
})

export const komponenSchema = z.object({
  bahanBakuId: z.string().nullish(),
  allocatedAmount: z.number(),
  maxRate: z.number(),
  rateBasis: basisTarifSchema,
  description: z.string().nullish(),
  id: z.string(),
  componentName: z.string(),
  anggaranId: z.string(),
  usedAmount: z.number(),
  remainingAmount: z.number(),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
})

export type AnggaranBaru = Pick<
  z.infer<typeof anggaranSchema>,
  'sekolahId' | 'startPeriod' | 'endPeriod' | 'totalAnggaran' | 'status' | 'description'
>

export type KomponenMasukan = Pick<
  z.infer<typeof komponenSchema>,
  'allocatedAmount' | 'maxRate' | 'rateBasis' | 'description'
> & { bahanBakuId: string }
