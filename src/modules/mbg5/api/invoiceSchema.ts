import { z } from 'zod'
import { itemKlaimSchema, statusKlaimSchema } from './claimSchema'

export const statusInvoiceSchema = z.enum(['BELUM_DIBAYAR', 'DIBAYAR_SEBAGIAN', 'LUNAS'])

const pembayaranSchema = z.object({
  id: z.string(),
  amount: z.number(),
  paymentDate: z.iso.date(),
  referenceNumber: z.string(),
  recordedBy: z.string(),
  createdAt: z.string(),
})

export const invoiceSchema = z.object({
  invoiceNumber: z.string(),
  invoiceDate: z.iso.date(),
  dueDate: z.iso.date(),
  totalAmount: z.number(),
  status: statusInvoiceSchema,
  paidAmount: z.number(),
  remainingAmount: z.number(),
  claimId: z.string(),
  claimDate: z.iso.date(),
  claimStatus: statusKlaimSchema,
  claimSubmittedBy: z.string().nullish(),
  claimApprovedBy: z.string().nullish(),
  claimApprovedAt: z.string().nullish(),
  anggaranId: z.string(),
  claimItems: itemKlaimSchema.array(),
  payments: pembayaranSchema.array(),
})

const agregatSchema = z.object({ jumlah: z.number().int(), totalNominal: z.number() })

export const statistikInvoiceSchema = z.object({
  claimStatistics: agregatSchema.extend({ status: statusKlaimSchema }).array(),
  invoiceStatistics: agregatSchema.extend({ status: z.iso.date() }).array(),
})

export type Invoice = z.infer<typeof invoiceSchema>
export type StatusInvoice = z.infer<typeof statusInvoiceSchema>
export type InvoiceBaru = Pick<Invoice, 'claimId' | 'invoiceDate' | 'dueDate'>
export type PembayaranBaru = Pick<
  z.infer<typeof pembayaranSchema>,
  'amount' | 'paymentDate' | 'referenceNumber'
>
