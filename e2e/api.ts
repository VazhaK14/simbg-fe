import { expect, type APIRequestContext, type Page } from '@playwright/test'

export const API = process.env.API_URL ?? 'http://localhost:8080/api'

export type Jenjang = 'SD' | 'SMP' | 'SMA_SMK'

export interface Sekolah {
  id: string
  npsn: string
  namaSekolah: string
}

export interface Rombel {
  id: string
  namaRombel: string
  sekolahId: string
}

export interface Penerima {
  id: string
  nama: string
  nisn: string
}

export function angkaAcak(panjang: number): string {
  let hasil = ''
  for (let i = 0; i < panjang; i += 1) {
    hasil += Math.floor(Math.random() * 10).toString()
  }
  return hasil
}

export function tag(awalan: string): string {
  return `${awalan}${angkaAcak(6)}`
}

async function data<T>(respons: Awaited<ReturnType<APIRequestContext['get']>>, status: number): Promise<T> {
  const badan = await respons.text()
  expect(respons.status(), badan).toBe(status)
  return (JSON.parse(badan) as { data: T }).data
}

export async function buatSekolah(
  request: APIRequestContext,
  ubah: Partial<{ npsn: string; namaSekolah: string; jenjang: Jenjang }> = {},
): Promise<Sekolah> {
  const respons = await request.post(`${API}/sekolah/create`, {
    data: {
      npsn: ubah.npsn ?? angkaAcak(8),
      namaSekolah: ubah.namaSekolah ?? tag('Sekolah Uji '),
      jenjang: ubah.jenjang ?? 'SD',
      provinsi: 'Jawa Barat',
      kota: 'Kota Depok',
      kecamatan: 'Beji',
      desa: 'Kemiri Muka',
      jalan: 'Jl. Margonda Raya 1',
      namaKepalaSekolah: 'Budi Santoso',
      teleponSekolah: '0215550001',
      tanggalBergabung: '2026-01-10',
    },
  })
  return data<Sekolah>(respons, 201)
}

export async function nonaktifkanSekolahApi(request: APIRequestContext, id: string) {
  return data(await request.delete(`${API}/sekolah/${id}/nonaktifkan`), 200)
}

export async function buatRombel(
  request: APIRequestContext,
  sekolahId: string,
  ubah: Partial<{ namaRombel: string; kuotaPenerima: number; tingkat: number; tahunAjaran: string }> = {},
): Promise<Rombel> {
  const respons = await request.post(`${API}/rombel/create`, {
    data: {
      sekolahId,
      namaRombel: ubah.namaRombel ?? tag('Rombel Uji '),
      tingkat: ubah.tingkat ?? 4,
      tahunAjaran: ubah.tahunAjaran ?? '2026/2027',
      kuotaPenerima: ubah.kuotaPenerima ?? 20,
    },
  })
  return data<Rombel>(respons, 201)
}

export async function ubahRombelApi(
  request: APIRequestContext,
  id: string,
  ubah: { kuotaPenerima?: number; status?: 'AKTIF' | 'DITUTUP' },
) {
  return data(await request.put(`${API}/rombel/update`, { data: { id, ...ubah } }), 200)
}

export async function buatPenerima(
  request: APIRequestContext,
  rombelId: string,
  ubah: Partial<{
    nama: string
    nisn: string
    jenisKelamin: 'L' | 'P'
    kondisiKhusus: string
    keterangan: string | null
  }> = {},
): Promise<Penerima> {
  const respons = await request.post(`${API}/penerima/create`, {
    data: {
      rombelId,
      nama: ubah.nama ?? tag('Penerima Uji '),
      nisn: ubah.nisn ?? angkaAcak(10),
      jenisKelamin: ubah.jenisKelamin ?? 'L',
      tanggalLahir: '2015-03-01',
      kondisiKhusus: ubah.kondisiKhusus ?? 'TIDAK_ADA',
      keterangan: ubah.keterangan ?? null,
    },
  })
  return data<Penerima>(respons, 201)
}

export async function ambilPetugas(request: APIRequestContext) {
  return data<{ id: string; nama: string; nip: string }[]>(await request.get(`${API}/petugas`), 200)
}

export async function verifikasiApi(request: APIRequestContext, id: string) {
  const [petugas] = await ambilPetugas(request)
  return data(
    await request.put(`${API}/penerima/verifikasi`, {
      data: { id, petugasVerifikasiId: petugas!.id, catatan: 'Dokumen lengkap' },
    }),
    200,
  )
}

export async function aktivasiApi(request: APIRequestContext, id: string) {
  return data(await request.put(`${API}/penerima/${id}/aktivasi`, { data: {} }), 200)
}

export async function tolakApi(request: APIRequestContext, id: string, alasan = 'Data tidak sesuai') {
  return data(await request.put(`${API}/penerima/tolak`, { data: { id, alasan } }), 200)
}

export async function nonaktifkanPenerimaApi(request: APIRequestContext, id: string, alasan = 'Pindah sekolah') {
  return data(await request.put(`${API}/penerima/nonaktifkan`, { data: { id, alasan } }), 200)
}

export async function penerimaAktif(request: APIRequestContext, rombelId: string): Promise<Penerima> {
  const penerima = await buatPenerima(request, rombelId)
  await verifikasiApi(request, penerima.id)
  await aktivasiApi(request, penerima.id)
  return penerima
}

export async function ambilDetailPenerimaApi(request: APIRequestContext, id: string) {
  return data<{ status: string; nama: string; riwayat: { statusBaru: string }[] }>(
    await request.get(`${API}/penerima/${id}`),
    200,
  )
}

export async function ambilDetailRombelApi(request: APIRequestContext, id: string) {
  return data<{ status: string; kuotaPenerima: number; jumlahPenerimaTerdaftar: number }>(
    await request.get(`${API}/rombel/${id}`),
    200,
  )
}

export async function ambilHomeApi(request: APIRequestContext) {
  return data<{
    jumlahSekolahAktif: number
    jumlahRombelAktif: number
    jumlahPenerimaAktif: number
    persentaseKuotaTerpakai: number
    jumlahMenungguVerifikasi: number
  }>(await request.get(`${API}/home`), 200)
}

export async function isiWilayah(page: Page) {
  const urutan = ['provinsi', 'kota', 'kecamatan', 'desa']
  for (const kunci of urutan) {
    const pilihan = page.locator(`#wilayah-${kunci}`)
    await expect(pilihan).toBeEnabled()
    await expect.poll(async () => pilihan.locator('option').count()).toBeGreaterThan(1)
    await pilihan.selectOption({ index: 1 })
  }
}

export async function tampilkanSemuaBaris(page: Page) {
  const panjang = page.locator('.dt-length select')
  await expect(panjang).toBeVisible()
  await panjang.selectOption('100')
}

export async function cariTabel(page: Page, kata: string) {
  await page.locator('.dt-search input').fill(kata)
}
