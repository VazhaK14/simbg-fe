export type Jenjang = 'SD' | 'SMP' | 'SMA_SMK'
export type StatusMitra = 'AKTIF' | 'NONAKTIF'
export type StatusRombel = 'AKTIF' | 'DITUTUP'
export type JenisKelamin = 'L' | 'P'
export type KondisiKhusus =
  | 'TIDAK_ADA'
  | 'ALERGI_MAKANAN'
  | 'DIET_KHUSUS'
  | 'DISABILITAS'
  | 'LAINNYA'
export type StatusPenerima = 'DIAJUKAN' | 'TERVERIFIKASI' | 'AKTIF' | 'NONAKTIF' | 'DITOLAK'
export type PeriodeStatistik = 'BULANAN' | 'KUARTAL'

export interface BaseResponse<T> {
  status: number
  message: string
  timestamp: string
  data: T
}

export interface Home {
  jumlahSekolahAktif: number
  jumlahRombelAktif: number
  jumlahPenerimaAktif: number
  persentaseKuotaTerpakai: number
  jumlahMenungguVerifikasi: number
}

export interface SekolahRingkasan {
  id: string
  npsn: string
  namaSekolah: string
  jenjang: Jenjang
  statusMitra: StatusMitra
}

export interface RombelRingkasan {
  id: string
  sekolahId: string
  namaSekolah: string
  namaRombel: string
  tingkat: number
  tahunAjaran: string
  kuotaPenerima: number
  jumlahPenerimaTerdaftar: number
  sisaKuota: number
  status: StatusRombel
}

export interface SekolahDetail extends SekolahRingkasan {
  provinsi: string
  kota: string
  kecamatan: string
  desa: string
  jalan: string
  namaKepalaSekolah: string
  teleponSekolah: string
  tanggalBergabung: string
  createdAt: string
  updatedAt: string
  rombel: RombelRingkasan[]
}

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
}

export interface PenerimaRingkasan {
  id: string
  nama: string
  nisn: string
  rombelId: string
  namaRombel: string
  namaSekolah: string
  jenisKelamin: JenisKelamin
  kondisiKhusus: KondisiKhusus
  status: StatusPenerima
  tanggalPengajuan: string
}

export interface RombelDetail extends RombelRingkasan {
  createdAt: string
  updatedAt: string
  penerima: PenerimaRingkasan[]
}

export interface RombelForm {
  sekolahId: string
  namaRombel: string
  tingkat: number | null
  tahunAjaran: string
  kuotaPenerima: number | null
}

export interface Petugas {
  id: string
  nip: string
  nama: string
  wilayahTugas: string
  email: string
  telepon: string
}

export interface Riwayat {
  id: string
  statusSebelumnya: StatusPenerima | null
  statusBaru: StatusPenerima
  tanggalPerubahan: string
  keterangan: string
}

export interface PenerimaDetail extends PenerimaRingkasan {
  sekolahId: string
  tanggalLahir: string
  keterangan: string | null
  tanggalVerifikasi: string | null
  tanggalAktivasi: string | null
  petugasVerifikasi: Petugas | null
  createdAt: string
  updatedAt: string
  riwayat: Riwayat[]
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

export interface AntrianVerifikasi {
  id: string
  nama: string
  namaSekolah: string
  namaRombel: string
  tanggalPengajuan: string
  hariMenunggu: number
  batasHari: number
}

export interface Statistik {
  period: PeriodeStatistik
  year: number
  labels: string[]
  diajukan: number[]
  diverifikasi: number[]
  ditolak: number[]
}

export interface Wilayah {
  code: string
  name: string
}
