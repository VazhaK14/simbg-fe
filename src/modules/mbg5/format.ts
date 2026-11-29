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
