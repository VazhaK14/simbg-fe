import { z } from 'zod'
import type { DetailPesanan, StatusPesanan } from './api/schema'

export const rupiahPesanan = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})
export const jumlahPesanan = new Intl.NumberFormat('id-ID', { maximumSignificantDigits: 17 })

export const labelStatusPesanan: Record<StatusPesanan, string> = {
  DIPESAN: 'Dipesan',
  SEBAGIAN_DITERIMA: 'Sebagian Diterima',
  SELESAI: 'Selesai',
  DITUTUP: 'Ditutup',
  DIBATALKAN: 'Dibatalkan',
}

export function dapatDiubah(detail: DetailPesanan) {
  return detail.pesanan.status === 'DIPESAN' && detail.penerimaan.length === 0
}

export function dapatDiterima(status: StatusPesanan) {
  return status === 'DIPESAN' || status === 'SEBAGIAN_DITERIMA'
}

export function bilanganPositif(value: string | number | null) {
  if (value === null || value === '') return undefined
  const number = Number(value)
  return Number.isSafeInteger(number) && number > 0 ? number : undefined
}

export function hitungSubtotal(jumlah: string | number | null, harga: string | number | null) {
  const quantity = bilanganPositif(jumlah)
  const price = bilanganPositif(harga)
  if (quantity === undefined || price === undefined) return undefined
  const subtotal = quantity * price
  return Number.isSafeInteger(subtotal) ? subtotal : undefined
}

export const pesananFormSchema = z
  .object({
    dapurId: z.string().min(1, 'Dapur wajib dipilih.'),
    pemasokId: z.string().min(1, 'Pemasok wajib dipilih.'),
    tanggalPesanan: z.iso.date('Tanggal pesanan wajib diisi.'),
    estimasiTiba: z.iso.date('Estimasi tiba wajib diisi.'),
    catatan: z.string().max(255, 'Catatan maksimal 255 karakter.'),
    createDetailPesananRequest: z
      .array(
        z.object({
          bahanBakuId: z.string().min(1, 'Bahan wajib dipilih.'),
          jumlahDipesan: z.int('Jumlah harus berupa bilangan bulat yang lebih dari 0.').positive(),
          hargaSatuan: z
            .int('Harga satuan harus berupa bilangan bulat yang lebih dari 0.')
            .positive(),
        }),
      )
      .min(1, 'Tambahkan minimal satu detail pesanan.'),
  })
  .superRefine((values, context) => {
    if (values.estimasiTiba < values.tanggalPesanan) {
      context.addIssue({
        code: 'custom',
        path: ['estimasiTiba'],
        message: 'Estimasi tiba tidak boleh sebelum tanggal pesanan.',
      })
    }
    const rows = values.createDetailPesananRequest
    if (new Set(rows.map(({ bahanBakuId }) => bahanBakuId)).size !== rows.length) {
      context.addIssue({
        code: 'custom',
        path: ['createDetailPesananRequest'],
        message: 'Setiap bahan hanya boleh dipilih satu kali.',
      })
    }
    const subtotals = rows.map((row) => hitungSubtotal(row.jumlahDipesan, row.hargaSatuan))
    if (
      subtotals.some((subtotal) => subtotal === undefined) ||
      !Number.isSafeInteger(subtotals.reduce<number>((sum, subtotal) => sum + (subtotal ?? 0), 0))
    ) {
      context.addIssue({
        code: 'custom',
        path: ['createDetailPesananRequest'],
        message: 'Subtotal atau total pesanan terlalu besar.',
      })
    }
  })

type FormValues = z.output<typeof pesananFormSchema>
export type PesananPayload = Pick<
  FormValues,
  'pemasokId' | 'estimasiTiba' | 'createDetailPesananRequest'
> & { catatan: string | null }
export type CreatePesananPayload = PesananPayload &
  Pick<FormValues, 'tanggalPesanan'> & { dapurId?: string }
