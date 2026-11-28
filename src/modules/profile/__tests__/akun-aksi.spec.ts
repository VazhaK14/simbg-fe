import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { hapusSesi, simpanSesi } from '../session'
import type { Akun } from '../types'
import AkunListView from '../views/AkunListView.vue'

const toast = vi.hoisted(() => ({
  success: vi.fn<(pesan: string) => void>(),
  error: vi.fn<(pesan: string, opsi?: { duration: number }) => void>(),
}))
vi.mock('vue-sonner', () => ({ toast }))

type FetchPalsu = (url: string, init?: RequestInit) => Promise<Partial<Response>>

function akun(data: Partial<Akun> & Pick<Akun, 'id' | 'username' | 'role'>): Akun {
  return {
    nama: data.username,
    email: null,
    roleLabel: data.role,
    dapurId: 'DPR0001',
    sekolahId: null,
    telepon: null,
    status: 'ACTIVE',
    createdAt: '2026-11-20T08:00:00',
    updatedAt: '2026-11-20T08:00:00',
    ...data,
  }
}

const adminSeeder = akun({ id: 'USR0001', username: 'dummy_admin', role: 'ADMIN' })
const adminLain = akun({ id: 'USR0009', username: 'admin', role: 'ADMIN' })
const petugas = akun({
  id: 'USR0003',
  username: 'petugas01',
  nama: 'Petugas Satu',
  role: 'PETUGAS_SPPG',
})

function amplop(data: unknown, status = 200) {
  return {
    ok: status < 400,
    status,
    json: async () => ({ status, message: 'ok', timestamp: '2026-11-25 10:00:00', data }),
  }
}

function galat(status: number, message: string) {
  return {
    ok: false,
    status,
    json: async () => ({ status, message, timestamp: 'x', data: null }),
  }
}

const stubs = {
  KepalaHalaman: {
    props: ['judul', 'sub'],
    template: '<header><h1>{{ judul }}</h1><slot /></header>',
  },
  RouterLink: { template: '<a><slot /></a>' },
  ModalKonfirmasi: {
    props: ['tampil', 'judul', 'pesan', 'labelYa', 'memproses'],
    emits: ['konfirmasi', 'batal'],
    template:
      '<div v-if="tampil" data-uji="konfirmasi"><p>{{ pesan }}</p><button data-uji="ya" @click="$emit(\'konfirmasi\')">{{ labelYa }}</button></div>',
  },
  Dialog: { props: ['open'], template: '<div v-if="open"><slot /></div>' },
  DialogContent: { template: '<div role="dialog"><slot /></div>' },
  DialogHeader: { template: '<div><slot /></div>' },
  DialogTitle: { template: '<h2><slot /></h2>' },
  DialogDescription: { template: '<p><slot /></p>' },
  DialogFooter: { template: '<div><slot /></div>' },
}

function panggilan(fetchPalsu: ReturnType<typeof vi.fn<FetchPalsu>>, method: string) {
  return fetchPalsu.mock.calls.filter(([, init]) => (init?.method ?? 'GET') === method)
}

async function pasang(fetchPalsu: ReturnType<typeof vi.fn<FetchPalsu>>) {
  vi.stubGlobal('fetch', fetchPalsu)
  const wrapper = mount(AkunListView, { global: { stubs } })
  await flushPromises()
  return wrapper
}

function baris(wrapper: Awaited<ReturnType<typeof pasang>>, username: string) {
  return wrapper.findAll('tbody tr').find((tr) => tr.text().includes(username))!
}

describe('aksi Ubah dan Nonaktifkan pada daftar akun', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 }))
    simpanSesi({
      token: `a.${payload}.c`,
      tokenType: 'Bearer',
      id: adminSeeder.id,
      username: adminSeeder.username,
      nama: 'Administrator',
      role: 'ADMIN',
      roleLabel: 'Administrator',
    })
    toast.success.mockClear()
    toast.error.mockClear()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    hapusSesi()
  })

  it('tidak menyediakan Ubah dan Nonaktifkan untuk akun ADMIN seeder', async () => {
    const fetchPalsu = vi
      .fn<FetchPalsu>()
      .mockResolvedValue(amplop([adminLain, adminSeeder, petugas]))
    const wrapper = await pasang(fetchPalsu)

    for (const username of ['dummy_admin', 'admin']) {
      expect(baris(wrapper, username).find('[data-uji=ubah-akun]').exists()).toBe(false)
      expect(baris(wrapper, username).find('[data-uji=nonaktifkan-akun]').exists()).toBe(false)
    }
    expect(baris(wrapper, 'petugas01').find('[data-uji=ubah-akun]').exists()).toBe(true)
    expect(baris(wrapper, 'petugas01').find('[data-uji=nonaktifkan-akun]').exists()).toBe(true)
  })

  it('Ubah memuat nama dan role, mengirim PUT, menutup modal, lalu memperbarui tabel', async () => {
    const diubah = { ...petugas, nama: 'Petugas Baru', role: 'KEPALA_SPPG' as const }
    let sudahDiubah = false
    const fetchPalsu = vi.fn<FetchPalsu>(async (_url, init) => {
      if (init?.method !== 'PUT') return amplop([sudahDiubah ? diubah : petugas])
      sudahDiubah = true
      return amplop([diubah])
    })
    const wrapper = await pasang(fetchPalsu)

    await baris(wrapper, 'petugas01').get('[data-uji=ubah-akun]').trigger('click')
    expect(wrapper.find('[role=dialog]').exists()).toBe(true)
    expect(wrapper.find('#akun-username').exists()).toBe(false)
    expect(wrapper.find('input[type=password]').exists()).toBe(false)
    expect(wrapper.get<HTMLInputElement>('#akun-nama').element.value).toBe('Petugas Satu')
    expect(wrapper.get<HTMLSelectElement>('#akun-role').element.value).toBe('PETUGAS_SPPG')

    await wrapper.get('#akun-nama').setValue('Petugas Baru')
    await wrapper.get('#akun-role').setValue('KEPALA_SPPG')
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    const [url, init] = panggilan(fetchPalsu, 'PUT')[0] ?? []
    expect(url).toContain('/akun/USR0003')
    expect(JSON.parse(String(init?.body))).toEqual({ nama: 'Petugas Baru', role: 'KEPALA_SPPG' })
    expect(wrapper.find('[role=dialog]').exists()).toBe(false)
    expect(panggilan(fetchPalsu, 'GET')).toHaveLength(2)
    expect(baris(wrapper, 'petugas01').text()).toContain('Petugas Baru')
    expect(toast.success).toHaveBeenCalledWith('Akun petugas01 berhasil diperbarui.')
  })

  it('Ubah menampilkan pesan backend dan modal tetap terbuka saat gagal', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>(async (_url, init) =>
      init?.method === 'PUT' ? galat(400, 'Akun belum memiliki dapur') : amplop([petugas]),
    )
    const wrapper = await pasang(fetchPalsu)

    await baris(wrapper, 'petugas01').get('[data-uji=ubah-akun]').trigger('click')
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[role=dialog]').exists()).toBe(true)
    expect(wrapper.get('[data-uji=galat-form]').text()).toBe('Akun belum memiliki dapur')
  })

  it('Nonaktifkan meminta konfirmasi sebelum DELETE lalu menghapus akun dari tabel', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>(async (_url, init) =>
      init?.method === 'DELETE' ? amplop([]) : amplop([adminSeeder, petugas]),
    )
    const wrapper = await pasang(fetchPalsu)

    await baris(wrapper, 'petugas01').get('[data-uji=nonaktifkan-akun]').trigger('click')
    expect(wrapper.find('[data-uji=konfirmasi]').exists()).toBe(true)
    expect(panggilan(fetchPalsu, 'DELETE')).toHaveLength(0)

    await wrapper.get('[data-uji=ya]').trigger('click')
    await flushPromises()

    const [url] = panggilan(fetchPalsu, 'DELETE')[0] ?? []
    expect(url).toContain('/akun/USR0003')
    expect(wrapper.text()).not.toContain('petugas01')
    expect(wrapper.text()).toContain('dummy_admin')
    expect(panggilan(fetchPalsu, 'GET')).toHaveLength(1)
    expect(wrapper.find('[data-uji=konfirmasi]').exists()).toBe(false)
    expect(toast.success).toHaveBeenCalledWith('Akun petugas01 berhasil dinonaktifkan.')
  })

  it('Nonaktifkan menampilkan pesan backend dan akun tetap di tabel saat gagal', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>(async (_url, init) =>
      init?.method === 'DELETE'
        ? galat(403, 'Anda tidak memiliki akses ke resource ini')
        : amplop([petugas]),
    )
    const wrapper = await pasang(fetchPalsu)

    await baris(wrapper, 'petugas01').get('[data-uji=nonaktifkan-akun]').trigger('click')
    await wrapper.get('[data-uji=ya]').trigger('click')
    await flushPromises()

    expect(toast.error).toHaveBeenCalledWith('Anda tidak memiliki akses ke resource ini', {
      duration: 7000,
    })
    expect(wrapper.text()).toContain('petugas01')
  })
})
