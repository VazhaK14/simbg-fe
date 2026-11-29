import { requestMbg5 } from './api'
import {
  invoiceSchema,
  statistikInvoiceSchema,
  type InvoiceBaru,
  type PembayaranBaru,
} from './invoiceSchema'

export function ambilDaftarInvoice(signal: AbortSignal) {
  return requestMbg5({ path: '/invoice', schema: invoiceSchema.array(), signal })
}

export function ambilInvoice(invoiceNumber: string, signal: AbortSignal) {
  return requestMbg5({
    path: '/invoice/' + encodeURIComponent(invoiceNumber),
    schema: invoiceSchema,
    signal,
  })
}

export function terbitkanInvoice(body: InvoiceBaru, signal: AbortSignal) {
  return requestMbg5({ path: '/invoice', method: 'POST', schema: invoiceSchema, body, signal })
}

export function catatPembayaran(invoiceNumber: string, body: PembayaranBaru, signal: AbortSignal) {
  return requestMbg5({
    path: '/invoice/' + encodeURIComponent(invoiceNumber) + '/payment',
    method: 'POST',
    schema: invoiceSchema,
    body,
    signal,
  })
}

export function ambilStatistikInvoice(signal: AbortSignal) {
  return requestMbg5({ path: '/invoice/statistik', schema: statistikInvoiceSchema, signal })
}
