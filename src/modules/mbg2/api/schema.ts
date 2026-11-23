import { z } from 'zod'

export const jenjangSchema = z.enum(['SD', 'SMP', 'SMA_SMK'])
export const statusMitraSchema = z.enum(['AKTIF', 'NONAKTIF'])
export const statusRombelSchema = z.enum(['AKTIF', 'DITUTUP'])
export const jenisKelaminSchema = z.enum(['L', 'P'])
export const kondisiKhususSchema = z.enum([
  'TIDAK_ADA',
  'ALERGI_MAKANAN',
  'DIET_KHUSUS',
  'DISABILITAS',
  'LAINNYA',
])
export const statusPenerimaSchema = z.enum([
  'DIAJUKAN',
  'TERVERIFIKASI',
  'AKTIF',
  'NONAKTIF',
  'DITOLAK',
])
export const periodeStatistikSchema = z.enum(['BULANAN', 'KUARTAL'])

export const homeSchema = z.object({
  jumlahSekolahAktif: z.number(),
  jumlahRombelAktif: z.number(),
  jumlahPenerimaAktif: z.number(),
  persentaseKuotaTerpakai: z.number(),
  jumlahMenungguVerifikasi: z.number(),
})

export const sekolahRingkasanSchema = z.object({
  id: z.string(),
  npsn: z.string(),
  namaSekolah: z.string(),
  jenjang: jenjangSchema,
  statusMitra: statusMitraSchema,
})

export const rombelRingkasanSchema = z.object({
  id: z.string(),
  sekolahId: z.string(),
  namaSekolah: z.string(),
  namaRombel: z.string(),
  tingkat: z.number(),
  tahunAjaran: z.string(),
  kuotaPenerima: z.number(),
  jumlahPenerimaTerdaftar: z.number(),
  sisaKuota: z.number(),
  status: statusRombelSchema,
})

export const sekolahDetailSchema = sekolahRingkasanSchema.extend({
  provinsi: z.string(),
  kota: z.string(),
  kecamatan: z.string(),
  desa: z.string(),
  jalan: z.string(),
  namaKepalaSekolah: z.string(),
  teleponSekolah: z.string(),
  tanggalBergabung: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  rombel: rombelRingkasanSchema.array(),
})

export const penerimaRingkasanSchema = z.object({
  id: z.string(),
  nama: z.string(),
  nisn: z.string(),
  rombelId: z.string(),
  namaRombel: z.string(),
  namaSekolah: z.string(),
  jenisKelamin: jenisKelaminSchema,
  kondisiKhusus: kondisiKhususSchema,
  status: statusPenerimaSchema,
  tanggalPengajuan: z.string(),
})

export const rombelDetailSchema = rombelRingkasanSchema.extend({
  createdAt: z.string(),
  updatedAt: z.string(),
  penerima: penerimaRingkasanSchema.array(),
})

export const petugasSchema = z.object({
  id: z.string(),
  nip: z.string(),
  nama: z.string(),
  wilayahTugas: z.string(),
  email: z.string(),
  telepon: z.string(),
})

export const riwayatSchema = z.object({
  id: z.string(),
  statusSebelumnya: statusPenerimaSchema.nullable(),
  statusBaru: statusPenerimaSchema,
  tanggalPerubahan: z.string(),
  keterangan: z.string(),
})

export const penerimaDetailSchema = penerimaRingkasanSchema.extend({
  sekolahId: z.string(),
  tanggalLahir: z.string(),
  keterangan: z.string().nullable(),
  tanggalVerifikasi: z.string().nullable(),
  tanggalAktivasi: z.string().nullable(),
  petugasVerifikasi: petugasSchema.nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  riwayat: riwayatSchema.array(),
})

export const antrianVerifikasiSchema = z.object({
  id: z.string(),
  nama: z.string(),
  namaSekolah: z.string(),
  namaRombel: z.string(),
  tanggalPengajuan: z.string(),
  hariMenunggu: z.number(),
  batasHari: z.number(),
})

export const statistikSchema = z.object({
  period: periodeStatistikSchema,
  year: z.number(),
  labels: z.string().array(),
  diajukan: z.number().array(),
  diverifikasi: z.number().array(),
  ditolak: z.number().array(),
})

export const wilayahSchema = z.object({ code: z.string(), name: z.string() })
