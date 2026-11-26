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
export const jenisInsidenSchema = z.enum([
  'KERACUNAN',
  'ALERGI',
  'KONTAMINASI',
  'BENDA_ASING',
  'LAINNYA',
])
export const tingkatKeparahanSchema = z.enum(['RINGAN', 'SEDANG', 'BERAT'])
export const statusInsidenSchema = z.enum(['DILAPORKAN', 'DITINJAU', 'SELESAI'])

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
  operatorSekolahId: z.string().nullish(),
  namaOperator: z.string().nullish(),
})

export const opsiOperatorSchema = z.object({
  id: z.string(),
  nama: z.string(),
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

export const verifikatorSchema = z.object({
  id: z.string(),
  nama: z.string(),
})

export const riwayatSchema = z.object({
  id: z.string(),
  statusSebelumnya: statusPenerimaSchema.nullable(),
  statusBaru: statusPenerimaSchema,
  tanggalPerubahan: z.string(),
  keterangan: z.string(),
  namaPelaku: z.string().nullable(),
})

export const penerimaDetailSchema = penerimaRingkasanSchema.extend({
  sekolahId: z.string(),
  tanggalLahir: z.string(),
  keterangan: z.string().nullable(),
  tanggalVerifikasi: z.string().nullable(),
  tanggalAktivasi: z.string().nullable(),
  petugasVerifikasi: verifikatorSchema.nullable(),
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

export const insidenRingkasanSchema = z.object({
  id: z.string(),
  sekolahId: z.string(),
  namaSekolah: z.string(),
  tanggalKejadian: z.string(),
  jenis: jenisInsidenSchema,
  tingkatKeparahan: tingkatKeparahanSchema,
  jumlahTerdampak: z.number(),
  status: statusInsidenSchema,
  namaDapur: z.string().nullable(),
})

export const insidenPelakuSchema = z.object({
  id: z.string().nullable(),
  nama: z.string().nullable(),
  tanggal: z.string().nullable(),
})

export const insidenRiwayatSchema = z.object({
  id: z.string(),
  statusSebelumnya: statusInsidenSchema.nullable(),
  statusBaru: statusInsidenSchema,
  tanggalPerubahan: z.string(),
  keterangan: z.string(),
  namaPelaku: z.string().nullable(),
})

export const penerimaAlergiSchema = z.object({
  id: z.string(),
  nama: z.string(),
  namaRombel: z.string(),
  keterangan: z.string().nullable(),
})

export const insidenDetailSchema = insidenRingkasanSchema.extend({
  deskripsi: z.string(),
  pengirimanId: z.string().nullable(),
  tanggalPengiriman: z.string().nullable(),
  dapurId: z.string().nullable(),
  menuSiklusId: z.string().nullable(),
  namaMenu: z.string().nullable(),
  pelapor: insidenPelakuSchema.nullable(),
  peninjau: insidenPelakuSchema.nullable(),
  tindakLanjut: z.string().nullable(),
  riwayat: insidenRiwayatSchema.array(),
  penerimaAlergi: penerimaAlergiSchema.array(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const pengirimanTersediaSchema = z.object({
  id: z.string(),
  tanggalDistribusi: z.string(),
  dapurId: z.string().nullable(),
  namaDapur: z.string().nullable(),
  status: z.string(),
})

export const statistikInsidenSchema = z.object({
  period: periodeStatistikSchema,
  year: z.number(),
  labels: z.string().array(),
  perJenis: z.object({ jenis: jenisInsidenSchema, jumlah: z.number().array() }).array(),
  totalTerdampak: z.number().array(),
})
