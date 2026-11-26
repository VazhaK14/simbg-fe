import type { z } from 'zod'
import type {
  jenjangSchema,
  statusMitraSchema,
  statusRombelSchema,
  jenisKelaminSchema,
  kondisiKhususSchema,
  statusPenerimaSchema,
  periodeStatistikSchema,
  jenisInsidenSchema,
  tingkatKeparahanSchema,
  statusInsidenSchema,
  insidenRingkasanSchema,
  insidenPelakuSchema,
  insidenRiwayatSchema,
  penerimaAlergiSchema,
  insidenDetailSchema,
  pengirimanTersediaSchema,
  statistikInsidenSchema,
  homeSchema,
  sekolahRingkasanSchema,
  opsiOperatorSchema,
  rombelRingkasanSchema,
  sekolahDetailSchema,
  penerimaRingkasanSchema,
  rombelDetailSchema,
  verifikatorSchema,
  riwayatSchema,
  penerimaDetailSchema,
  antrianVerifikasiSchema,
  statistikSchema,
  wilayahSchema,
} from '../api/schema'

export type Jenjang = z.infer<typeof jenjangSchema>
export type StatusMitra = z.infer<typeof statusMitraSchema>
export type StatusRombel = z.infer<typeof statusRombelSchema>
export type JenisKelamin = z.infer<typeof jenisKelaminSchema>
export type KondisiKhusus = z.infer<typeof kondisiKhususSchema>
export type StatusPenerima = z.infer<typeof statusPenerimaSchema>
export type PeriodeStatistik = z.infer<typeof periodeStatistikSchema>
export type JenisInsiden = z.infer<typeof jenisInsidenSchema>
export type TingkatKeparahan = z.infer<typeof tingkatKeparahanSchema>
export type StatusInsiden = z.infer<typeof statusInsidenSchema>
export type InsidenRingkasan = z.infer<typeof insidenRingkasanSchema>
export type InsidenPelaku = z.infer<typeof insidenPelakuSchema>
export type InsidenRiwayat = z.infer<typeof insidenRiwayatSchema>
export type PenerimaAlergi = z.infer<typeof penerimaAlergiSchema>
export type InsidenDetail = z.infer<typeof insidenDetailSchema>
export type PengirimanTersedia = z.infer<typeof pengirimanTersediaSchema>
export type StatistikInsiden = z.infer<typeof statistikInsidenSchema>
export type Home = z.infer<typeof homeSchema>
export type SekolahRingkasan = z.infer<typeof sekolahRingkasanSchema>
export type OpsiOperator = z.infer<typeof opsiOperatorSchema>
export type RombelRingkasan = z.infer<typeof rombelRingkasanSchema>
export type SekolahDetail = z.infer<typeof sekolahDetailSchema>
export type PenerimaRingkasan = z.infer<typeof penerimaRingkasanSchema>
export type RombelDetail = z.infer<typeof rombelDetailSchema>
export type Verifikator = z.infer<typeof verifikatorSchema>
export type Riwayat = z.infer<typeof riwayatSchema>
export type PenerimaDetail = z.infer<typeof penerimaDetailSchema>
export type AntrianVerifikasi = z.infer<typeof antrianVerifikasiSchema>
export type Statistik = z.infer<typeof statistikSchema>
export type Wilayah = z.infer<typeof wilayahSchema>

export interface SekolahForm {
  npsn: string
  namaSekolah: string
  jenjang: Jenjang | ''
  provinsi: string
  kota: string
  kecamatan: string
  desa: string
  jalan: string
  namaKepalaSekolah: string
  teleponSekolah: string
  tanggalBergabung: string
  operatorSekolahId: string
}

export interface RombelForm {
  sekolahId: string
  namaRombel: string
  tingkat: number | null
  tahunAjaran: string
  kuotaPenerima: number | null
}

export interface PenerimaForm {
  rombelId: string
  nama: string
  nisn: string
  jenisKelamin: JenisKelamin | ''
  tanggalLahir: string
  kondisiKhusus: KondisiKhusus
  keterangan: string
}

export interface InsidenForm {
  sekolahId: string
  tanggalKejadian: string
  jenis: JenisInsiden | ''
  tingkatKeparahan: TingkatKeparahan | ''
  jumlahTerdampak: number | null
  deskripsi: string
  pengirimanId: string
}
