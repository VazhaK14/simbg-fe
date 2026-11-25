import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hapusSesi, simpanSesi } from '@/modules/profile/session'
import { penerimaDetailSchema } from '../api/schema'

type FetchPalsu = (url: string, init?: RequestInit) => Promise<Partial<Response>>

const detail = {
  id: 'PNR0001',
  nama: 'Anak Uji',
  nisn: '0000000011',
  rombelId: 'RBL0001',
  namaRombel: 'Kelas 4A',
  namaSekolah: 'SDN Menteng 01',
  jenisKelamin: 'L',
  kondisiKhusus: 'TIDAK_ADA',
  status: 'TERVERIFIKASI',
  tanggalPengajuan: '2026-10-01T08:00:00.000+07:00',
  sekolahId: 'SKL0001',
  tanggalLahir: '2015-03-01',
  keterangan: null,
  tanggalVerifikasi: '2026-10-02T08:00:00.000+07:00',
  tanggalAktivasi: null,
  petugasVerifikasi: { id: 'USR0005', nama: 'Operator Satu' },
  createdAt: '2026-10-01T08:00:00.000+07:00',
  updatedAt: '2026-10-02T08:00:00.000+07:00',
  riwayat: [
    {
      id: 'RWT0001',
      statusSebelumnya: null,
      statusBaru: 'DIAJUKAN',
      tanggalPerubahan: '2026-10-01T08:00:00.000+07:00',
      keterangan: 'Pengajuan dibuat',
      namaPelaku: 'Operator Satu',
    },
    {
      id: 'RWT0002',
      statusSebelumnya: 'DIAJUKAN',
      statusBaru: 'TERVERIFIKASI',
      tanggalPerubahan: '2026-10-02T08:00:00.000+07:00',
      keterangan: 'Data sesuai',
      namaPelaku: null,
    },
  ],
}

function amplop(data: unknown) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ status: 200, message: 'Success', timestamp: '2026-11-25 10:00:00', data }),
  }
}

describe('klien API MBG2', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    hapusSesi()
  })

  it('verifikasi hanya mengirim id dan catatan beserta token bearer', async () => {
    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 }))
    simpanSesi({
      token: `a.${payload}.c`,
      tokenType: 'Bearer',
      id: 'USR0005',
      username: 'operator',
      nama: 'Operator Satu',
      role: 'OPERATOR_SEKOLAH',
      roleLabel: 'Operator Sekolah',
    })
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop(detail))
    vi.stubGlobal('fetch', fetchPalsu)

    const { verifikasiPenerima } = await import('../api/penerima')
    const hasil = await verifikasiPenerima('PNR0001', 'Data sesuai')

    expect(hasil.petugasVerifikasi?.nama).toBe('Operator Satu')
    const [url, init] = fetchPalsu.mock.calls[0]!
    expect(url).toContain('/penerima/verifikasi')
    expect(init!.method).toBe('PUT')
    expect(JSON.parse(init!.body as string)).toEqual({ id: 'PNR0001', catatan: 'Data sesuai' })
    expect((init!.headers as Headers).get('Authorization')).toMatch(/^Bearer a\./)
  })

  it('detail penerima menerima verifikator tanpa nip dan riwayat tanpa nama pelaku', () => {
    const hasil = penerimaDetailSchema.parse(detail)
    expect(hasil.riwayat[0]!.namaPelaku).toBe('Operator Satu')
    expect(hasil.riwayat[1]!.namaPelaku).toBeNull()
  })
})
