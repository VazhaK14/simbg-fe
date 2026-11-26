import { z } from 'zod'
import { todayJakarta } from '@/lib/format'
import type { PesananUntukPenerimaan } from './api/schema'

export interface IsianDetailPenerimaan {
  jumlahDiterima: number | string
  jumlahDitolak: number | string
  alasanPenolakan: string
  kodeBatch: string
  tanggalKadaluarsa: string
}

export interface IsianPenerimaan {
  tanggalPenerimaan: string
  nomorDokumen: string
  catatan: string
  detail: IsianDetailPenerimaan[]
}

export interface CatatPenerimaanPayload {
  pesananId: string
  tanggalPenerimaan: string
  nomorDokumen: string | null
  catatan: string | null
  detailPenerimaan: {
    detailPesananId: string
    jumlahDiterima: number
    jumlahDitolak: number
    alasanPenolakan: string | null
    kodeBatch: string | null
    tanggalKadaluarsa: string | null
  }[]
}

const tanggalSchema = z.iso.date()
const jumlahSchema = z.number().nonnegative()

export function dapatDiterima(status: PesananUntukPenerimaan['pesanan']['status']) {
  return status === 'DIPESAN' || status === 'SEBAGIAN_DITERIMA'
}

export function validasiPenerimaan(
  isian: IsianPenerimaan,
  { pesanan, detailPesanan }: PesananUntukPenerimaan,
) {
  const tanggal = isian.tanggalPenerimaan
  const header: Partial<Record<'tanggalPenerimaan' | 'nomorDokumen' | 'catatan', string>> = {}
  if (!tanggalSchema.safeParse(tanggal).success) {
    header.tanggalPenerimaan = 'Tanggal penerimaan wajib diisi.'
  } else if (tanggal < pesanan.tanggalPesan || tanggal > todayJakarta()) {
    header.tanggalPenerimaan = 'Tanggal penerimaan harus antara tanggal pesanan dan hari ini.'
  }
  for (const key of ['nomorDokumen', 'catatan'] as const) {
    if (isian[key].trim().length > 255) header[key] = 'Maksimal 255 karakter.'
  }

  const baris: Partial<Record<keyof IsianDetailPenerimaan, string>>[] = []
  const detailPenerimaan: CatatPenerimaanPayload['detailPenerimaan'] = []
  isian.detail.forEach((nilai, index) => {
    const detail = detailPesanan[index]
    if (!detail) return
    const errors: (typeof baris)[number] = {}
    baris[index] = errors
    const diterima = Number(nilai.jumlahDiterima)
    const ditolak = Number(nilai.jumlahDitolak)
    const kodeBatch = nilai.kodeBatch.trim()
    const alasan = nilai.alasanPenolakan.trim()
    if (!jumlahSchema.safeParse(diterima).success) {
      errors.jumlahDiterima = 'Jumlah diterima harus berupa angka nol atau lebih.'
    } else if (diterima > detail.sisaJumlah) {
      errors.jumlahDiterima = 'Jumlah diterima tidak boleh melebihi sisa pesanan.'
    }
    if (!jumlahSchema.safeParse(ditolak).success) {
      errors.jumlahDitolak = 'Jumlah ditolak harus berupa angka nol atau lebih.'
    }
    if (diterima > 0) {
      if (!kodeBatch) errors.kodeBatch = 'Kode batch wajib diisi.'
      else if (kodeBatch.length > 255) errors.kodeBatch = 'Maksimal 255 karakter.'

      if (!tanggalSchema.safeParse(nilai.tanggalKadaluarsa).success) {
        errors.tanggalKadaluarsa = 'Tanggal kedaluwarsa wajib diisi.'
      } else if (!header.tanggalPenerimaan && nilai.tanggalKadaluarsa < tanggal) {
        errors.tanggalKadaluarsa = 'Tanggal kedaluwarsa tidak boleh sebelum tanggal penerimaan.'
      }
    }
    if (ditolak > 0) {
      if (!alasan) errors.alasanPenolakan = 'Alasan penolakan wajib diisi.'
      else if (alasan.length > 255) errors.alasanPenolakan = 'Maksimal 255 karakter.'
    }
    if (diterima > 0 || ditolak > 0) {
      detailPenerimaan.push({
        detailPesananId: detail.id,
        jumlahDiterima: diterima,
        jumlahDitolak: ditolak,
        alasanPenolakan: ditolak > 0 ? alasan : null,
        kodeBatch: diterima > 0 ? kodeBatch : null,
        tanggalKadaluarsa: diterima > 0 ? nilai.tanggalKadaluarsa : null,
      })
    }
  })

  const detailError = detailPenerimaan.length
    ? ''
    : 'Isi jumlah diterima atau ditolak pada minimal satu bahan.'
  const valid =
    !Object.keys(header).length &&
    !baris.some((errors) => Object.keys(errors).length) &&
    !detailError
  const payload: CatatPenerimaanPayload | undefined = valid
    ? {
        pesananId: pesanan.id,
        tanggalPenerimaan: `${tanggal}T00:00:00`,
        nomorDokumen: isian.nomorDokumen.trim() || null,
        catatan: isian.catatan.trim() || null,
        detailPenerimaan,
      }
    : undefined
  return { header, baris, detailError, payload }
}
