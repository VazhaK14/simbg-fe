import { http } from '@/shared/api/http'
import type {
  AntrianVerifikasi,
  KondisiKhusus,
  PenerimaDetail,
  PenerimaForm,
  PenerimaRingkasan,
  Petugas,
  Statistik,
  StatusPenerima,
} from '@/modules/mbg2/types/api'

export interface FilterPenerima {
  status: StatusPenerima | ''
  kondisiKhusus: KondisiKhusus | ''
  q: string
}

export const ambilDaftarPenerima = (filter: FilterPenerima) =>
  http.get<PenerimaRingkasan[]>('/penerima', { ...filter })

export const ambilDetailPenerima = (id: string) => http.get<PenerimaDetail>(`/penerima/${id}`)

export const buatPenerima = (form: PenerimaForm) =>
  http.post<PenerimaDetail>('/penerima/create', {
    rombelId: form.rombelId,
    nama: form.nama,
    nisn: form.nisn,
    jenisKelamin: form.jenisKelamin,
    tanggalLahir: form.tanggalLahir,
    kondisiKhusus: form.kondisiKhusus,
    keterangan: form.keterangan.trim() === '' ? null : form.keterangan,
  })

export const ubahPenerima = (id: string, form: Omit<PenerimaForm, 'rombelId' | 'nisn'>) =>
  http.put<PenerimaDetail>('/penerima/update', {
    id,
    nama: form.nama,
    jenisKelamin: form.jenisKelamin,
    tanggalLahir: form.tanggalLahir,
    kondisiKhusus: form.kondisiKhusus,
    keterangan: form.keterangan.trim() === '' ? null : form.keterangan,
  })

export const verifikasiPenerima = (id: string, petugasVerifikasiId: string, catatan: string) =>
  http.put<PenerimaDetail>('/penerima/verifikasi', { id, petugasVerifikasiId, catatan })

export const aktivasiPenerima = (id: string) => http.put<PenerimaDetail>(`/penerima/${id}/aktivasi`)

export const tolakPenerima = (id: string, alasan: string) =>
  http.put<PenerimaDetail>('/penerima/tolak', { id, alasan })

export const nonaktifkanPenerima = (id: string, alasan: string) =>
  http.put<PenerimaDetail>('/penerima/nonaktifkan', { id, alasan })

export const tinjauUlangPenerima = (id: string, alasan: string) =>
  http.put<PenerimaDetail>('/penerima/tinjau-ulang', { id, alasan })

export const ambilAntrianVerifikasi = () => http.get<AntrianVerifikasi[]>('/penerima/antrian-verifikasi')

export const ambilStatistik = (period: string, year: number) =>
  http.get<Statistik>('/penerima/statistik', { period, year })

export const ambilDaftarPetugas = () => http.get<Petugas[]>('/petugas')
