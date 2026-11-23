import { requestMbg2 } from './client'
import {
  penerimaRingkasanSchema,
  penerimaDetailSchema,
  antrianVerifikasiSchema,
  statistikSchema,
  petugasSchema,
} from './schema'
import type { KondisiKhusus, PenerimaForm, StatusPenerima } from '../types/api'

export interface FilterPenerima {
  status: StatusPenerima | ''
  kondisiKhusus: KondisiKhusus | ''
  q: string
}

export const ambilDaftarPenerima = (filter: FilterPenerima) =>
  requestMbg2({ path: '/penerima', schema: penerimaRingkasanSchema.array(), query: { ...filter } })

export const ambilDetailPenerima = (id: string) =>
  requestMbg2({ path: `/penerima/${id}`, schema: penerimaDetailSchema })

export const buatPenerima = (form: PenerimaForm) =>
  requestMbg2({
    path: '/penerima/create',
    schema: penerimaDetailSchema,
    method: 'POST',
    body: {
      rombelId: form.rombelId,
      nama: form.nama,
      nisn: form.nisn,
      jenisKelamin: form.jenisKelamin,
      tanggalLahir: form.tanggalLahir,
      kondisiKhusus: form.kondisiKhusus,
      keterangan: form.keterangan.trim() === '' ? null : form.keterangan,
    },
  })

export const ubahPenerima = (id: string, form: Omit<PenerimaForm, 'rombelId' | 'nisn'>) =>
  requestMbg2({
    path: '/penerima/update',
    schema: penerimaDetailSchema,
    method: 'PUT',
    body: {
      id,
      nama: form.nama,
      jenisKelamin: form.jenisKelamin,
      tanggalLahir: form.tanggalLahir,
      kondisiKhusus: form.kondisiKhusus,
      keterangan: form.keterangan.trim() === '' ? null : form.keterangan,
    },
  })

export const verifikasiPenerima = (id: string, petugasVerifikasiId: string, catatan: string) =>
  requestMbg2({
    path: '/penerima/verifikasi',
    schema: penerimaDetailSchema,
    method: 'PUT',
    body: { id, petugasVerifikasiId, catatan },
  })

export const aktivasiPenerima = (id: string) =>
  requestMbg2({
    path: `/penerima/${id}/aktivasi`,
    schema: penerimaDetailSchema,
    method: 'PUT',
    body: {},
  })

export const tolakPenerima = (id: string, alasan: string) =>
  requestMbg2({
    path: '/penerima/tolak',
    schema: penerimaDetailSchema,
    method: 'PUT',
    body: { id, alasan },
  })

export const nonaktifkanPenerima = (id: string, alasan: string) =>
  requestMbg2({
    path: '/penerima/nonaktifkan',
    schema: penerimaDetailSchema,
    method: 'PUT',
    body: { id, alasan },
  })

export const tinjauUlangPenerima = (id: string, alasan: string) =>
  requestMbg2({
    path: '/penerima/tinjau-ulang',
    schema: penerimaDetailSchema,
    method: 'PUT',
    body: { id, alasan },
  })

export const ambilAntrianVerifikasi = () =>
  requestMbg2({ path: '/penerima/antrian-verifikasi', schema: antrianVerifikasiSchema.array() })

export const ambilStatistik = (period: string, year: number) =>
  requestMbg2({ path: '/penerima/statistik', schema: statistikSchema, query: { period, year } })

export const ambilDaftarPetugas = () =>
  requestMbg2({ path: '/petugas', schema: petugasSchema.array() })
