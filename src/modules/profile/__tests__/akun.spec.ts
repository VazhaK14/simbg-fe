import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import AkunFormModal from '../components/AkunFormModal.vue'
import { hapusSesi, simpanSesi } from '../session'
import type { Akun, AkunDiubah } from '../types'

const akunContoh: Akun = {
  id: 'USR0002',
  username: 'gizi01',
  nama: 'Ahli Gizi Satu',
  email: 'gizi01@simbg.local',
  role: 'AHLI_GIZI',
  roleLabel: 'Ahli Gizi',
  dapurId: 'DPR0001',
  sekolahId: null,
  telepon: null,
  status: 'ACTIVE',
  createdAt: '2026-11-20T08:00:00',
  updatedAt: '2026-11-20T08:00:00',
}

const akunDiubahContoh: AkunDiubah = {
  id: 'USR0002',
  username: 'gizi01',
  nama: 'Baru',
  role: 'PETUGAS_SPPG',
  roleLabel: 'Petugas SPPG',
  dapurId: 'DPR0001',
  createdAt: '2026-11-20T08:00:00+07:00',
  updatedAt: '2026-11-25T10:00:00+07:00',
}

type FetchPalsu = (url: string, init?: RequestInit) => Promise<Partial<Response>>

function amplop(data: unknown, status = 200) {
  return {
    ok: status < 400,
    status,
    json: async () => ({ status, message: 'ok', timestamp: '2026-11-25 10:00:00', data }),
  }
}

const stubs = {
  Dialog: { props: ['open'], template: '<div v-if="open"><slot /></div>' },
  DialogContent: { template: '<div role="dialog"><slot /></div>' },
  DialogHeader: { template: '<div><slot /></div>' },
  DialogTitle: { template: '<h2><slot /></h2>' },
  DialogDescription: { template: '<p><slot /></p>' },
  DialogFooter: { template: '<div><slot /></div>' },
}

function pasang(props: { mode: 'tambah' | 'ubah'; akun?: Akun | null }) {
  return mount(AkunFormModal, { props: { tampil: true, ...props }, global: { stubs } })
}

describe('klien API akun', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    hapusSesi()
  })

  it('mengirim token bearer pada permintaan akun', async () => {
    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 }))
    simpanSesi({
      token: `a.${payload}.c`,
      tokenType: 'Bearer',
      id: 'USR0001',
      username: 'admin',
      nama: 'Administrator',
      role: 'ADMIN',
      roleLabel: 'Administrator',
    })
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop([akunContoh]))
    vi.stubGlobal('fetch', fetchPalsu)

    const { ambilDaftarAkun } = await import('../api/akun')
    const hasil = await ambilDaftarAkun({ role: 'AHLI_GIZI', q: ' gizi ' })

    expect(hasil).toHaveLength(1)
    const [url, init] = fetchPalsu.mock.calls[0]!
    expect(url).toContain('/akun?role=AHLI_GIZI&q=gizi')
    expect((init!.headers as Headers).get('Authorization')).toMatch(/^Bearer a\./)
  })

  it('menghapus sesi saat server menjawab 401 untuk token yang dikirim', async () => {
    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 }))
    simpanSesi({
      token: `a.${payload}.c`,
      tokenType: 'Bearer',
      id: 'USR0001',
      username: 'admin',
      nama: 'Administrator',
      role: 'ADMIN',
      roleLabel: 'Administrator',
    })
    vi.stubGlobal(
      'fetch',
      vi.fn<FetchPalsu>().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({
          status: 401,
          message: 'Sesi berakhir, silakan login kembali',
          timestamp: 'x',
          data: null,
        }),
      }),
    )

    const { ambilDaftarAkun } = await import('../api/akun')
    const { sudahLogin } = await import('../session')

    await expect(ambilDaftarAkun({ role: '', q: '' })).rejects.toMatchObject({ status: 401 })
    expect(sudahLogin()).toBe(false)
  })
})

describe('AkunFormModal', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('tidak dirender saat tidak tampil', () => {
    const wrapper = mount(AkunFormModal, {
      props: { tampil: false, mode: 'tambah' },
      global: { stubs },
    })
    expect(wrapper.find('[role=dialog]').exists()).toBe(false)
  })

  it('mode tambah menampilkan username dan password serta hanya role non-ADMIN', () => {
    const wrapper = pasang({ mode: 'tambah' })

    expect(wrapper.find('#akun-username').exists()).toBe(true)
    expect(wrapper.find('#akun-password').exists()).toBe(true)
    const nilaiRole = wrapper.findAll('#akun-role option').map((o) => o.attributes('value'))
    expect(nilaiRole).toEqual([
      '',
      'KOORDINATOR_BGN',
      'KEPALA_SPPG',
      'AHLI_GIZI',
      'PETUGAS_SPPG',
      'OPERATOR_SEKOLAH',
    ])
  })

  it('menolak form kosong tanpa memanggil server', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>()
    vi.stubGlobal('fetch', fetchPalsu)
    const wrapper = pasang({ mode: 'tambah' })

    await wrapper.find('form').trigger('submit')

    expect(fetchPalsu).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Username wajib diisi.')
    expect(wrapper.text()).toContain('Password wajib diisi.')
    expect(wrapper.text()).toContain('Nama wajib diisi.')
    expect(wrapper.text()).toContain('Role wajib dipilih.')
  })

  it('menolak password kurang dari 6 karakter', async () => {
    const wrapper = pasang({ mode: 'tambah' })
    await wrapper.find('#akun-username').setValue('gizi02')
    await wrapper.find('#akun-password').setValue('12345')
    await wrapper.find('#akun-nama').setValue('Ahli Gizi Dua')
    await wrapper.find('#akun-role').setValue('KOORDINATOR_BGN')

    await wrapper.find('form').trigger('submit')

    expect(wrapper.text()).toContain('Password minimal 6 karakter.')
  })

  it('mengirim POST akun dan memancarkan tersimpan saat berhasil', async () => {
    const akunBaru = {
      ...akunContoh,
      role: 'KOORDINATOR_BGN',
      roleLabel: 'Koordinator BGN',
      dapurId: null,
    }
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop(akunBaru, 201))
    vi.stubGlobal('fetch', fetchPalsu)
    const wrapper = pasang({ mode: 'tambah' })
    await wrapper.find('#akun-username').setValue(' gizi01 ')
    await wrapper.find('#akun-password').setValue('rahasia123')
    await wrapper.find('#akun-nama').setValue('Ahli Gizi Satu')
    await wrapper.find('#akun-role').setValue('KOORDINATOR_BGN')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    const [url, init] = fetchPalsu.mock.calls[0]!
    expect(url).toMatch(/\/akun$/)
    expect(init!.method).toBe('POST')
    expect(JSON.parse(init!.body as string)).toEqual({
      username: 'gizi01',
      password: 'rahasia123',
      nama: 'Ahli Gizi Satu',
      role: 'KOORDINATOR_BGN',
    })
    expect(wrapper.emitted('tersimpan')?.[0]).toEqual([akunBaru])
  })

  it('menampilkan pesan 409 dari backend saat username sudah dipakai', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<FetchPalsu>().mockResolvedValue({
        ok: false,
        status: 409,
        json: async () => ({
          status: 409,
          message: 'Username sudah digunakan',
          timestamp: 'x',
          data: null,
        }),
      }),
    )
    const wrapper = pasang({ mode: 'tambah' })
    await wrapper.find('#akun-username').setValue('gizi01')
    await wrapper.find('#akun-password').setValue('rahasia123')
    await wrapper.find('#akun-nama').setValue('Ahli Gizi Satu')
    await wrapper.find('#akun-role').setValue('KOORDINATOR_BGN')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[data-uji=galat-form]').text()).toBe('Username sudah digunakan')
    expect(wrapper.emitted('tersimpan')).toBeUndefined()
  })

  it('role terikat dapur memuat pilihan dapur dari MBG3 dan mengirim dapurId', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>().mockImplementation(async (url, init) => {
      if (url.includes('/dapur')) {
        return amplop([
          { id: 'DPR0001', namaDapur: 'SPPG Beji', status: 'AKTIF' },
          { id: 'DPR0002', namaDapur: 'SPPG Lama', status: 'NONAKTIF' },
        ])
      }
      return init?.method === 'POST' ? amplop(akunContoh, 201) : amplop([])
    })
    vi.stubGlobal('fetch', fetchPalsu)
    const wrapper = pasang({ mode: 'tambah' })
    expect(wrapper.find('#akun-dapur').exists()).toBe(false)
    await wrapper.find('#akun-username').setValue('gizi01')
    await wrapper.find('#akun-password').setValue('rahasia123')
    await wrapper.find('#akun-nama').setValue('Ahli Gizi Satu')
    await wrapper.find('#akun-role').setValue('AHLI_GIZI')
    await flushPromises()

    const opsi = wrapper.findAll('#akun-dapur option').map((o) => o.attributes('value'))
    expect(opsi).toEqual(['', 'DPR0001'])
    await wrapper.find('#akun-dapur').setValue('DPR0001')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    const kirim = fetchPalsu.mock.calls.find(([, init]) => init?.method === 'POST')!
    expect(JSON.parse(kirim[1]!.body as string)).toEqual({
      username: 'gizi01',
      password: 'rahasia123',
      nama: 'Ahli Gizi Satu',
      role: 'AHLI_GIZI',
      dapurId: 'DPR0001',
    })
    expect(wrapper.emitted('tersimpan')?.[0]).toEqual([akunContoh])
  })

  it('menolak role terikat dapur tanpa dapur dan tidak memanggil POST', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop([]))
    vi.stubGlobal('fetch', fetchPalsu)
    const wrapper = pasang({ mode: 'tambah' })
    await wrapper.find('#akun-username').setValue('kepala01')
    await wrapper.find('#akun-password').setValue('rahasia123')
    await wrapper.find('#akun-nama').setValue('Kepala Satu')
    await wrapper.find('#akun-role').setValue('KEPALA_SPPG')
    await flushPromises()

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain('Dapur wajib dipilih untuk role ini.')
    expect(fetchPalsu.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false)
  })

  it('beralih ke isian manual ID dapur saat MBG3 tidak dapat dihubungi', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>().mockImplementation(async (_url, init) => {
      if (init?.method === 'POST') return amplop(akunContoh, 201)
      throw new TypeError('gagal')
    })
    vi.stubGlobal('fetch', fetchPalsu)
    const wrapper = pasang({ mode: 'tambah' })
    await wrapper.find('#akun-username').setValue('petugas01')
    await wrapper.find('#akun-password').setValue('rahasia123')
    await wrapper.find('#akun-nama').setValue('Petugas Satu')
    await wrapper.find('#akun-role').setValue('PETUGAS_SPPG')
    await flushPromises()

    expect(wrapper.find('#akun-dapur').element.tagName).toBe('INPUT')
    expect(wrapper.text()).toContain('Daftar dapur tidak dapat dimuat')
    await wrapper.find('#akun-dapur').setValue('DPR0003')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    const kirim = fetchPalsu.mock.calls.find(([, init]) => init?.method === 'POST')!
    expect(JSON.parse(kirim[1]!.body as string)).toMatchObject({
      role: 'PETUGAS_SPPG',
      dapurId: 'DPR0003',
    })
  })

  it('mode ubah menampilkan nama dan role akun tanpa kolom password', () => {
    const wrapper = pasang({ mode: 'ubah', akun: akunContoh })

    expect(wrapper.find('input[type=password]').exists()).toBe(false)
    expect(wrapper.find('#akun-username').exists()).toBe(false)
    expect(wrapper.get<HTMLInputElement>('#akun-nama').element.value).toBe('Ahli Gizi Satu')
    expect(wrapper.get<HTMLSelectElement>('#akun-role').element.value).toBe('AHLI_GIZI')
    expect(
      wrapper.get<HTMLOptionElement>('#akun-role option[value=PETUGAS_SPPG]').element.disabled,
    ).toBe(false)
    expect(
      wrapper.get<HTMLOptionElement>('#akun-role option[value=OPERATOR_SEKOLAH]').element.disabled,
    ).toBe(true)
  })

  it('membatasi perubahan role pada akun tanpa dapur atau sekolah', () => {
    const wrapper = pasang({
      mode: 'ubah',
      akun: { ...akunContoh, role: 'KOORDINATOR_BGN', dapurId: null },
    })

    const opsiTersedia = wrapper
      .findAll<HTMLOptionElement>('#akun-role option')
      .filter((opsi) => !opsi.element.disabled)
      .map((opsi) => opsi.element.value)
    expect(opsiTersedia).toEqual(['KOORDINATOR_BGN'])
    expect(wrapper.find('#akun-role option[value=ADMIN]').exists()).toBe(false)
  })

  it('menolak nama kosong tanpa memanggil server', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>()
    vi.stubGlobal('fetch', fetchPalsu)
    const wrapper = pasang({ mode: 'ubah', akun: akunContoh })
    await wrapper.get('#akun-nama').setValue(' ')

    await wrapper.get('form').trigger('submit')

    expect(fetchPalsu).not.toHaveBeenCalled()
    expect(wrapper.get('#akun-nama').attributes('aria-invalid')).toBe('true')
    expect(wrapper.text()).toContain('Nama wajib diisi.')
  })

  it('mode ubah mengirim PUT hanya dengan nama dan role', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop([akunDiubahContoh]))
    vi.stubGlobal('fetch', fetchPalsu)
    const wrapper = pasang({ mode: 'ubah', akun: akunContoh })
    await wrapper.find('#akun-nama').setValue('Baru')
    await wrapper.find('#akun-role').setValue('PETUGAS_SPPG')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    const [url, init] = fetchPalsu.mock.calls[0]!
    expect(url).toMatch(/\/akun\/USR0002$/)
    expect(init!.method).toBe('PUT')
    expect(JSON.parse(init!.body as string)).toEqual({ nama: 'Baru', role: 'PETUGAS_SPPG' })
    expect(wrapper.emitted('tersimpan')?.[0]).toEqual([akunDiubahContoh])
  })

  it('mode ubah menampilkan pesan aturan dari backend, misalnya akun belum punya dapur', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<FetchPalsu>().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          status: 400,
          message: 'Akun belum memiliki dapur',
          timestamp: 'x',
          data: null,
        }),
      }),
    )
    const wrapper = pasang({ mode: 'ubah', akun: akunContoh })
    await wrapper.find('#akun-role').setValue('KEPALA_SPPG')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[data-uji=galat-form]').text()).toBe('Akun belum memiliki dapur')
    expect(wrapper.emitted('tersimpan')).toBeUndefined()
  })
})

describe('ubahAkun dan nonaktifkanAkun', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('ubahAkun mengambil akun pertama dari daftar respons PUT', async () => {
    vi.stubGlobal('fetch', vi.fn<FetchPalsu>().mockResolvedValue(amplop([akunDiubahContoh])))
    const { ubahAkun } = await import('../api/akun')

    const hasil = await ubahAkun('USR0002', { nama: 'Baru', role: 'PETUGAS_SPPG' })

    expect(hasil).toEqual(akunDiubahContoh)
  })

  it('ubahAkun menolak respons PUT berupa daftar kosong', async () => {
    vi.stubGlobal('fetch', vi.fn<FetchPalsu>().mockResolvedValue(amplop([])))
    const { ubahAkun } = await import('../api/akun')

    await expect(ubahAkun('USR0002', { nama: 'Baru', role: 'AHLI_GIZI' })).rejects.toBeDefined()
  })

  it('nonaktifkanAkun mengirim DELETE dan menerima daftar kosong', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop([]))
    vi.stubGlobal('fetch', fetchPalsu)
    const { nonaktifkanAkun } = await import('../api/akun')

    await expect(nonaktifkanAkun('USR0003')).resolves.toBeUndefined()

    const [url, init] = fetchPalsu.mock.calls[0]!
    expect(url).toMatch(/\/akun\/USR0003$/)
    expect(init!.method).toBe('DELETE')
  })
})
