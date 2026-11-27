import { z } from 'zod'
import { env } from '@/lib/env'
import { buatHttp as buatPermintaan } from '@/shared/api/http'
import { currentToken } from '@/shared/auth/session'
import { tolakSesi } from '@/modules/profile/session'

function buatKlien(baseUrl: string, authenticated = true) {
  const request = buatPermintaan(baseUrl, authenticated
    ? { token: () => currentToken() ?? null, saatTidakSah: tolakSesi }
    : {})
  return {
    get: <T>(path: string, query?: Record<string, string | number | null | undefined>) =>
      request({ path, query, schema: z.unknown() }) as Promise<T>,
    post: <T>(path: string, body: unknown) =>
      request({ path, method: 'POST', body, schema: z.unknown() }) as Promise<T>,
    put: <T>(path: string, body?: unknown) =>
      request({ path, method: 'PUT', body: body ?? {}, schema: z.unknown() }) as Promise<T>,
    delete: <T>(path: string) =>
      request({ path, method: 'DELETE', schema: z.unknown() }) as Promise<T>,
  }
}

const api = buatKlien(import.meta.env.VITE_MBG3_API_URL ?? `${env.MBG3_BASE_URL}/api`)
const profileApi = buatKlien(env.PROFILE_BASE_URL)
const profilePublicApi = buatKlien(env.PROFILE_BASE_URL, false)

export interface Dapur { id: string; namaDapur: string; alamat?: string; wilayah?: string; kapasitasProduksiHarian?: number; namaPenanggungJawab?: string; telepon?: string; status: string; updatedAt?: string }
export interface Sekolah { id: string; npsn: string; namaSekolah: string; jenjang: string; alamat: string; status: string; dapur: Dapur | null; kebutuhanPorsiHarian: number | null; namaKontak: string | null; teleponKontak: string | null; terakhirSinkronAt?: string; createdAt?: string; updatedAt?: string }
export interface SekolahDetail extends Sekolah { riwayatPengiriman: { pengirimanId: string; tanggalDistribusi: string; status: string; jumlahPorsiDikirim: number; jumlahPorsiDiterima: number | null }[]; penerimaAktifMbg2: number | null; penerimaAktifTersedia: number | null; selisihKebutuhan: number | null; rekapPenerimaTersedia: boolean; peringatanKebutuhanNegatif: boolean; sekolahNonaktif: boolean }
export interface Jadwal { id: string; dapurId: string; namaDapur: string; tanggalDistribusi: string; totalPorsiTersedia: number; totalPorsiDialokasikan: number; sisaPorsi: number; jumlahSekolahTeralokasi: number; status: string }
export interface JadwalDetail extends Jadwal { dapur: Dapur; alasanPembatalan: string | null; pengiriman: Pengiriman[]; sekolahBelumDialokasikan: Sekolah[] }
export interface Pengiriman { id: string; jadwalId: string; tanggalDistribusi?: string; sekolah: Sekolah; status: string; kebutuhanPorsi?: number; jumlahPorsiDikirim: number; jumlahPorsiDiterima: number | null; kodeKonfirmasi?: string; kurirId?: string; namaKurir?: string; waktuBerangkat?: string; batasWaktuTiba?: string; waktuDiterima?: string; kondisiPenerimaan?: string; namaPenerimaSekolah?: string; catatanPenerimaan?: string; dapurId?: string; namaDapur?: string; menuSiklusId?: string }
export interface PengirimanDetail extends Pengiriman { dapur: Dapur; kurir: { id: string; nama: string; telepon?: string; jenisKendaraan: string; platNomor: string } | null; createdAt?: string; updatedAt?: string; porsiTerbuang: number | null; lamaPerjalananMenit: number | null; sekolahNonaktif: boolean; riwayat: { id: string; statusSebelumnya: string | null; statusBaru: string; tanggalPerubahan: string; keterangan: string; namaPelaku: string; rolePengubah: string; sumber: string }[] }
export interface StatistikItem { label: string; diterima: number; diterimaSebagian: number; ditolak: number; kedaluwarsa: number; gagal: number; porsiTerbuang: number }
export interface Realisasi { dari: string; sampai: string; totalPengiriman: number; porsiDikirim: number; porsiDiterima: number; porsiTerbuang: number; items: { sekolahId: string; namaSekolah: string; jumlahPengiriman: number; porsiDikirim: number; porsiDiterima: number; porsiTerbuang: number }[] }
export interface Riwayat { id: string; pengirimanId: string; namaSekolah: string; namaDapur: string; statusSebelumnya: string | null; statusBaru: string; tanggalPerubahan: string; keterangan: string; dilakukanOleh: string; namaPelaku: string; rolePengubah?: string; sumber: string }
export interface HalamanRiwayat { items: Riwayat[]; page: number; size: number; totalElements: number }

export const ambilSekolah = (query: Record<string, string | number | null | undefined> = {}) => api.get<Sekolah[]>('/sekolah', query)
export const ambilDetailSekolah = (id: string) => api.get<SekolahDetail>(`/sekolah/${id}`)
export const sinkronSekolah = () => api.post<{ jumlahDitambahkan: number; jumlahDiperbarui: number; waktuSinkron?: string }>('/sekolah/sinkron', {})
export const ubahSekolah = (body: { id: string; dapurId: string; kebutuhanPorsiHarian: number; namaKontak: string; teleponKontak: string }) => api.put<Sekolah>('/sekolah/update', body)
export const ambilDapur = () => api.get<Dapur[]>('/dapur')
export const ambilDetailDapur = (id: string) => api.get<Dapur>(`/dapur/${id}`)
export type DapurPayload = Pick<Dapur, 'namaDapur' | 'alamat' | 'wilayah' | 'kapasitasProduksiHarian' | 'namaPenanggungJawab' | 'telepon'>
export const buatDapur = (body: DapurPayload) => api.post<Dapur>('/dapur/create', body)
export const ubahDapur = (id: string, body: DapurPayload) => api.put<Dapur>('/dapur/update', { id, ...body })
export const nonaktifkanDapur = (id: string) => api.delete<Dapur>(`/dapur/${id}/nonaktifkan`)
export const ambilKurir = () => api.get<{ id: string; nama: string }[]>('/kurir')
export const ambilJadwal = (query: Record<string, string | number | null | undefined> = {}) => api.get<Jadwal[]>('/jadwal', query)
export const ambilDetailJadwal = (id: string) => api.get<JadwalDetail>(`/jadwal/${id}`)
export const buatJadwal = (body: { dapurId: string; tanggalDistribusi: string; totalPorsiTersedia: number }) => api.post<Jadwal>('/jadwal/create', body)
export const ubahJadwal = (id: string, totalPorsiTersedia: number) => api.put<Jadwal>('/jadwal/update', { id, totalPorsiTersedia })
export const salinJadwal = (id: string, tanggalDistribusi: string) => api.post<{ jadwalId: string; tanggalDistribusi: string; status: string; totalPorsiTersedia: number; totalPorsiDialokasikan: number; pengiriman: { id: string; sekolahId: string; jumlahPorsiDikirim: number }[]; dilewati: { sekolahId: string; alasan: string }[] }>(`/jadwal/${id}/salin`, { tanggalDistribusi })
export const finalisasiJadwal = (id: string) => api.put<Jadwal>(`/jadwal/${id}/finalisasi`)
export const batalkanJadwal = (id: string, alasanPembatalan: string) => api.put<Jadwal>('/jadwal/batalkan', { id, alasanPembatalan })
export const generateAlokasi = (id: string) => api.post<{ pengiriman: Pengiriman[]; totalPorsiDialokasikan: number }>(`/jadwal/${id}/generate-alokasi`, {})
export const ambilAlokasi = (jadwalId: string) => api.get<Pengiriman[]>(`/jadwal/${jadwalId}/pengiriman`)
export const buatAlokasi = (jadwalId: string, sekolahId: string, jumlahPorsiDikirim: number) => api.post<Pengiriman>(`/jadwal/${jadwalId}/pengiriman`, { sekolahId, jumlahPorsiDikirim })
export const ubahAlokasi = (jadwalId: string, pengirimanId: string, jumlahPorsiDikirim: number) => api.put<Pengiriman>(`/jadwal/${jadwalId}/pengiriman/${pengirimanId}`, { jumlahPorsiDikirim })
export const batalkanAlokasi = (jadwalId: string, pengirimanId: string, alasan: string) => api.post<Pengiriman>(`/jadwal/${jadwalId}/pengiriman/${pengirimanId}/batalkan`, { alasan })
export const ambilBeritaAcara = (id: string) => api.get<{ jadwalId: string; tanggalDistribusi: string; namaDapur: string; totalPengiriman: number; porsiDikirim: number; porsiDiterima: number; porsiTerbuang: number; items: { pengirimanId: string; sekolahId: string; namaSekolah: string; status: string; jumlahPorsiDikirim: number; jumlahPorsiDiterima: number; porsiTerbuang: number; waktuDiterima: string | null }[] }>(`/jadwal/${id}/berita-acara`)
export const ambilPengiriman = (params: Record<string, string | number | undefined> = {}) => api.get<Pengiriman[]>('/pengiriman', params)
export const ambilAntrianKonfirmasi = () => api.get<Pengiriman[]>('/pengiriman/antrian-konfirmasi')
export const ambilDetailPengiriman = (id: string) => api.get<PengirimanDetail>(`/pengiriman/${id}`)
export const berangkatkan = (id: string, kurirId: string, waktuBerangkat: string) => api.put<unknown>('/pengiriman/berangkat', { id, kurirId, waktuBerangkat })
export const tandaiGagal = (id: string, alasan: string) => api.put<unknown>('/pengiriman/gagal', { id, alasan })
export const konfirmasiPenerimaan = (body: { id: string; kodeKonfirmasi: string; waktuDiterima: string; jenisKonfirmasi?: string; jumlahPorsiDiterima?: number; kondisiPenerimaan?: string; namaPenerimaSekolah: string; catatanPenerimaan?: string }) => api.put<unknown>('/konfirmasi', body)
export const cekKonfirmasi = (id: string, kodeKonfirmasi: string) => api.post<{ id: string; namaSekolah: string; namaDapur: string; namaKurir: string; jumlahPorsiDikirim: number; waktuBerangkat: string; batasWaktuTiba: string }>('/konfirmasi/cek', { id, kodeKonfirmasi })
export const ambilRealisasi = (dari: string, sampai: string, dapurId?: string, sekolahId?: string) => api.get<Realisasi>('/laporan/realisasi', { dari, sampai, dapurId, sekolahId })
export const ambilRiwayat = (params: Record<string, string | number | undefined>) => api.get<HalamanRiwayat>('/riwayat', params)
export const ambilStatistik = (period: string, year: number) => api.get<{ period: string; year: number; items: StatistikItem[] }>('/pengiriman/statistik', { period, year })
export const login = (username: string, password: string) => profilePublicApi.post<{ token: string; tokenType: string; id: string; username: string; nama: string; role: string; roleLabel: string }>('/auth/login', { username, password })
export const me = () => profileApi.get<{ id: string; username: string; nama: string; role: string; dapurId?: string; sekolahId?: string }>('/auth/me')
export const ambilHome = () => api.get<{ jadwalHariIni: Jadwal[]; sedangDalamPerjalanan: number; tingkatKeberhasilanBulanIni: number; pengirimanGagalKedaluwarsaBulanIni: number; porsiTerbuangBulanIni: number }>('/home')
