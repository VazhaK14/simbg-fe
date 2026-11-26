import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { hapusSesi, simpanSesi } from '@/modules/profile/session'
import { mbg2Module } from '@/modules/mbg2/module'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { insidenDetailSchema, statistikInsidenSchema } from '../api/schema'
import { boleh, ROLE_LAPOR_INSIDEN, ROLE_TINJAU_INSIDEN } from '../utils/akses'
import type { InsidenForm } from '../types/api'

type FetchPalsu = (url: string, init?: RequestInit) => Promise<Partial<Response>>

const detail = {
  id: 'INS0001',
  sekolahId: 'SKL0001',
  namaSekolah: 'SDN Menteng 01',
  tanggalKejadian: '2026-11-20',
  jenis: 'ALERGI',
  tingkatKeparahan: 'SEDANG',
  jumlahTerdampak: 2,
  status: 'DILAPORKAN',
  namaDapur: null,
  deskripsi: 'Dua siswa gatal setelah makan',
  pengirimanId: null,
  tanggalPengiriman: null,
  dapurId: null,
  menuSiklusId: null,
  namaMenu: null,
  pelapor: { id: 'USR0005', nama: 'Operator Satu', tanggal: '2026-11-20 10:00:00' },
  peninjau: null,
  tindakLanjut: null,
  riwayat: [
    {
      id: 'RWI0001',
      statusSebelumnya: null,
      statusBaru: 'DILAPORKAN',
      tanggalPerubahan: '2026-11-20 10:00:00',
      keterangan: 'Laporan dibuat',
      namaPelaku: 'Operator Satu',
    },
  ],
  penerimaAlergi: [{ id: 'PNR0001', nama: 'Budi', namaRombel: '1A', keterangan: null }],
  createdAt: '2026-11-20 10:00:00',
  updatedAt: '2026-11-20 10:00:00',
}

function amplop(data: unknown) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ status: 200, message: 'Success', timestamp: '2026-11-25 10:00:00', data }),
  }
}

function login(role: string) {
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 }))
  simpanSesi({
    token: `a.${payload}.c`,
    tokenType: 'Bearer',
    id: 'USR0005',
    username: 'uji',
    nama: 'Pengguna Uji',
    role: role as never,
    roleLabel: role,
  })
}

describe('API insiden MBG2', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    hapusSesi()
  })

  it('skema detail menerima nilai kosong dan penerima alergi', () => {
    const hasil = insidenDetailSchema.parse(detail)
    expect(hasil.peninjau).toBeNull()
    expect(hasil.namaMenu).toBeNull()
    expect(hasil.penerimaAlergi).toHaveLength(1)
  })

  it('skema statistik memuat deret per jenis dan total terdampak', () => {
    const hasil = statistikInsidenSchema.parse({
      period: 'KUARTAL',
      year: 2026,
      labels: ['Q1', 'Q2', 'Q3', 'Q4'],
      perJenis: [{ jenis: 'KERACUNAN', jumlah: [0, 0, 1, 2] }],
      totalTerdampak: [0, 0, 3, 5],
    })
    expect(hasil.totalTerdampak[3]).toBe(5)
  })

  it('lapor insiden mengirim pengirimanId null saat tidak dipilih beserta token', async () => {
    login('OPERATOR_SEKOLAH')
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop(detail))
    vi.stubGlobal('fetch', fetchPalsu)
    const { buatInsiden } = await import('../api/insiden')
    const form: InsidenForm = {
      sekolahId: 'SKL0001',
      tanggalKejadian: '2026-11-20',
      jenis: 'ALERGI',
      tingkatKeparahan: 'SEDANG',
      jumlahTerdampak: 2,
      deskripsi: '  Dua siswa gatal  ',
      pengirimanId: '',
    }
    await buatInsiden(form)
    const [url, init] = fetchPalsu.mock.calls[0]!
    expect(url).toContain('/insiden/create')
    expect(init!.method).toBe('POST')
    expect(JSON.parse(init!.body as string)).toEqual({
      sekolahId: 'SKL0001',
      tanggalKejadian: '2026-11-20',
      jenis: 'ALERGI',
      tingkatKeparahan: 'SEDANG',
      jumlahTerdampak: 2,
      deskripsi: 'Dua siswa gatal',
      pengirimanId: null,
    })
    expect((init!.headers as Headers).get('Authorization')).toMatch(/^Bearer a\./)
  })

  it('tinjau dan selesaikan memakai endpoint yang benar', async () => {
    login('KOORDINATOR_BGN')
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop(detail))
    vi.stubGlobal('fetch', fetchPalsu)
    const { selesaikanInsiden, tinjauInsiden } = await import('../api/insiden')
    await tinjauInsiden('INS0001')
    await selesaikanInsiden('INS0001', ' Menu diganti ')
    expect(fetchPalsu.mock.calls[0]![0]).toContain('/insiden/INS0001/tinjau')
    expect(fetchPalsu.mock.calls[0]![1]!.method).toBe('PUT')
    expect(fetchPalsu.mock.calls[1]![0]).toContain('/insiden/selesaikan')
    expect(JSON.parse(fetchPalsu.mock.calls[1]![1]!.body as string)).toEqual({
      id: 'INS0001',
      tindakLanjut: 'Menu diganti',
    })
  })

  it('daftar mengirim filter yang terisi saja sebagai query', async () => {
    login('ADMIN')
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop([]))
    vi.stubGlobal('fetch', fetchPalsu)
    const { ambilDaftarInsiden } = await import('../api/insiden')
    await ambilDaftarInsiden({ status: 'DITINJAU', jenis: '', tingkatKeparahan: 'BERAT' })
    const url = fetchPalsu.mock.calls[0]![0]
    expect(url).toContain('status=DITINJAU')
    expect(url).toContain('tingkatKeparahan=BERAT')
    expect(url).not.toContain('jenis=')
  })
})

describe('akses insiden', () => {
  it('peran yang boleh melapor dan meninjau sesuai ketentuan', () => {
    expect(boleh('OPERATOR_SEKOLAH', ROLE_LAPOR_INSIDEN)).toBe(true)
    expect(boleh('KEPALA_SPPG', ROLE_LAPOR_INSIDEN)).toBe(false)
    expect(boleh('KOORDINATOR_BGN', ROLE_TINJAU_INSIDEN)).toBe(true)
    expect(boleh('OPERATOR_SEKOLAH', ROLE_TINJAU_INSIDEN)).toBe(false)
    expect(boleh(null, ROLE_TINJAU_INSIDEN)).toBe(false)
  })

  it('menu Insiden hanya muncul untuk peran yang berhak', () => {
    const labelUntuk = (role: string | null) =>
      mbg2Module.navigation.flatMap((g) =>
        g.items
          .filter((i) => !i.roles || (role !== null && i.roles.includes(role)))
          .map((i) => i.label),
      )
    expect(labelUntuk('AHLI_GIZI')).toContain('Laporan Insiden')
    expect(labelUntuk('ADMIN')).toContain('Laporan Insiden')
    expect(labelUntuk('PETUGAS_SPPG')).not.toContain('Laporan Insiden')
    expect(labelUntuk(null)).not.toContain('Laporan Insiden')
  })

  it('lencana insiden memakai label dan gaya yang sesuai', () => {
    const status = mount(StatusBadge, { props: { jenis: 'insiden', nilai: 'SELESAI' } })
    expect(status.text()).toBe('Selesai')
    expect(status.classes()).toContain('lencana--penuh')
    const berat = mount(StatusBadge, { props: { jenis: 'keparahan', nilai: 'BERAT' } })
    expect(berat.text()).toBe('Berat')
    expect(berat.classes()).toContain('lencana--aksen')
  })
})

describe('router guard insiden', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
  })
  afterEach(() => hapusSesi())

  it('belum login diarahkan ke login dengan query redirect', async () => {
    const { default: router } = await import('@/router')
    await router.push('/mbg2/insiden/statistik')
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/mbg2/insiden/statistik')
  })

  it('peran yang tidak diizinkan diarahkan ke halaman 403', async () => {
    login('OPERATOR_SEKOLAH')
    const { default: router } = await import('@/router')
    await router.push('/mbg2/insiden/statistik')
    expect(router.currentRoute.value.path).toBe('/403')
    await router.push('/mbg2/insiden/create')
    expect(router.currentRoute.value.name).toBe('insiden-lapor')
  })
})
