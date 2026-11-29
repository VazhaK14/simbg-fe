export const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export const labelBasisTarif = {
  PER_PORSI: 'Per porsi',
  PER_HARI: 'Per hari',
  TOTAL: 'Total',
} as const
<<<<<<< HEAD
=======

export const labelStatusInvoice = {
  BELUM_DIBAYAR: 'Belum dibayar',
  DIBAYAR_SEBAGIAN: 'Dibayar sebagian',
  LUNAS: 'Lunas',
} as const

const bulanInvoice = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

export function formatBulanInvoice(periode: string) {
  return bulanInvoice.format(new Date(periode.slice(0, 7) + '-01'))
}
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
