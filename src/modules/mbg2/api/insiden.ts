import { requestMbg2 } from './client'
import {
  insidenDetailSchema,
  insidenRingkasanSchema,
  pengirimanTersediaSchema,
  statistikInsidenSchema,
} from './schema'
import type { InsidenForm, JenisInsiden, StatusInsiden, TingkatKeparahan } from '../types/api'

export interface FilterInsiden {
  status: StatusInsiden | ''
  jenis: JenisInsiden | ''
  tingkatKeparahan: TingkatKeparahan | ''
}

export const ambilDaftarInsiden = (filter: FilterInsiden) =>
  requestMbg2({ path: '/insiden', schema: insidenRingkasanSchema.array(), query: { ...filter } })

export const ambilDetailInsiden = (id: string) =>
  requestMbg2({ path: `/insiden/${id}`, schema: insidenDetailSchema })

export const buatInsiden = (form: InsidenForm) =>
  requestMbg2({
    path: '/insiden/create',
    schema: insidenDetailSchema,
    method: 'POST',
    body: {
      sekolahId: form.sekolahId,
      tanggalKejadian: form.tanggalKejadian,
      jenis: form.jenis,
      tingkatKeparahan: form.tingkatKeparahan,
      jumlahTerdampak: form.jumlahTerdampak,
      deskripsi: form.deskripsi.trim(),
      pengirimanId: form.pengirimanId === '' ? null : form.pengirimanId,
    },
  })

export const tinjauInsiden = (id: string) =>
  requestMbg2({
    path: `/insiden/${id}/tinjau`,
    schema: insidenDetailSchema,
    method: 'PUT',
    body: {},
  })

export const selesaikanInsiden = (id: string, tindakLanjut: string) =>
  requestMbg2({
    path: '/insiden/selesaikan',
    schema: insidenDetailSchema,
    method: 'PUT',
    body: { id, tindakLanjut: tindakLanjut.trim() },
  })

export const ambilPengirimanTersedia = (sekolahId: string) =>
  requestMbg2({
    path: '/insiden/pengiriman-tersedia',
    schema: pengirimanTersediaSchema.array(),
    query: { sekolahId },
  })

export const ambilStatistikInsiden = (period: string, year: number) =>
  requestMbg2({
    path: '/insiden/statistik',
    schema: statistikInsidenSchema,
    query: { period, year },
  })
