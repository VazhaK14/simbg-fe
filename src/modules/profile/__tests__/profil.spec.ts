import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import BidangForm from '../components/BidangForm.vue'
import { hapusSesi, perbaruiNama, simpanSesi, useSesi } from '../session'
import ProfilView from '../views/ProfilView.vue'

type FetchPalsu = (url: string, init?: RequestInit) => Promise<Partial<Response>>

const profilContoh = {
  id: 'USR0002',
  username: 'gizi01',
  nama: 'Ahli Gizi Satu',
  email: 'gizi01@simbg.local',
  role: 'AHLI_GIZI',
  dapurId: null,
  sekolahId: null,
  telepon: null,
}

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
  KepalaHalaman: { props: ['judul', 'sub'], template: '<h1>{{ judul }}</h1>' },
}

async function pasang(fetchPalsu: ReturnType<typeof vi.fn<FetchPalsu>>) {
  vi.stubGlobal('fetch', fetchPalsu)
  const wrapper = mount(ProfilView, { global: { stubs } })
  await flushPromises()
  return wrapper
}

describe('BidangForm', () => {
  it('menautkan label, kontrol, catatan, dan pesan galat lewat atribut aria', () => {
    const wrapper = mount(BidangForm, {
      props: { id: 'x', label: 'Nama', galat: 'Wajib diisi.', catatan: 'Catatan.' },
      slots: { default: '<input v-bind="params.atribut" />' },
      global: { stubs: { Label: { template: '<label><slot /></label>' } } },
    })
    const kontrol = wrapper.find('input')
    expect(kontrol.attributes('id')).toBe('x')
    expect(kontrol.attributes('aria-invalid')).toBe('true')
    expect(kontrol.attributes('aria-describedby')).toBe('x-galat x-catatan')
    expect(wrapper.find('#x-galat').text()).toBe('Wajib diisi.')
  })

  it('tidak menandai kontrol tidak valid saat tidak ada galat', () => {
    const wrapper = mount(BidangForm, {
      props: { id: 'y', label: 'Nama' },
      slots: { default: '<input v-bind="params.atribut" />' },
      global: { stubs: { Label: { template: '<label><slot /></label>' } } },
    })
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined()
  })
})

describe('sesi: perbaruiNama', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
  })

  it('memperbarui nama pengguna pada sesi dan penyimpanan', () => {
    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 }))
    simpanSesi({
      token: `a.${payload}.c`,
      tokenType: 'Bearer',
      id: 'USR0002',
      username: 'gizi01',
      nama: 'Lama',
      role: 'AHLI_GIZI',
      roleLabel: 'Ahli Gizi',
    })

    perbaruiNama('Baru')

    expect(useSesi().pengguna.value?.nama).toBe('Baru')
    expect(localStorage.getItem('simbg.sesi')).toContain('Baru')
  })

  it('tidak melakukan apa pun saat belum login', () => {
    perbaruiNama('Baru')
    expect(useSesi().pengguna.value).toBeNull()
  })
})

describe('ProfilView', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('menampilkan data akun dari /auth/me', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop(profilContoh))
    const wrapper = await pasang(fetchPalsu)

    expect(fetchPalsu.mock.calls[0]![0]).toMatch(/\/auth\/me$/)
    const data = wrapper.find('[data-uji=data-profil]').text()
    expect(data).toContain('gizi01')
    expect(data).toContain('Ahli Gizi Satu')
    expect(data).toContain('Ahli Gizi')
    expect((wrapper.find('#profil-nama').element as HTMLInputElement).value).toBe('Ahli Gizi Satu')
  })

  it('menolak nama kosong tanpa memanggil server', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop(profilContoh))
    const wrapper = await pasang(fetchPalsu)
    await wrapper.find('#profil-nama').setValue('   ')

    await wrapper.find('[data-uji=form-nama]').trigger('submit')

    expect(fetchPalsu).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('Nama wajib diisi.')
  })

  it('mengirim PUT /auth/profil dan menampilkan nama baru', async () => {
    const fetchPalsu = vi
      .fn<FetchPalsu>()
      .mockResolvedValueOnce(amplop(profilContoh))
      .mockResolvedValueOnce(amplop({ ...profilContoh, nama: 'Nama Baru' }))
    const wrapper = await pasang(fetchPalsu)
    await wrapper.find('#profil-nama').setValue(' Nama Baru ')

    await wrapper.find('[data-uji=form-nama]').trigger('submit')
    await flushPromises()

    const [url, init] = fetchPalsu.mock.calls[1]!
    expect(url).toMatch(/\/auth\/profil$/)
    expect(init!.method).toBe('PUT')
    expect(JSON.parse(init!.body as string)).toEqual({ nama: 'Nama Baru' })
    expect(wrapper.find('[data-uji=data-profil]').text()).toContain('Nama Baru')
  })

  it('memvalidasi password baru dan konfirmasinya', async () => {
    const fetchPalsu = vi.fn<FetchPalsu>().mockResolvedValue(amplop(profilContoh))
    const wrapper = await pasang(fetchPalsu)
    const form = wrapper.find('[data-uji=form-password]')

    await form.trigger('submit')
    expect(wrapper.text()).toContain('Password lama wajib diisi.')
    expect(wrapper.text()).toContain('Password baru wajib diisi.')

    await wrapper.find('#profil-password-lama').setValue('rahasia123')
    await wrapper.find('#profil-password-baru').setValue('12345')
    await wrapper.find('#profil-password-konfirmasi').setValue('12345')
    await form.trigger('submit')
    expect(wrapper.text()).toContain('Password baru minimal 6 karakter.')

    await wrapper.find('#profil-password-baru').setValue('rahasia123')
    await wrapper.find('#profil-password-konfirmasi').setValue('rahasia123')
    await form.trigger('submit')
    expect(wrapper.text()).toContain('Password baru harus berbeda dari password lama.')

    await wrapper.find('#profil-password-baru').setValue('passwordBaru1')
    await wrapper.find('#profil-password-konfirmasi').setValue('beda')
    await form.trigger('submit')
    expect(wrapper.text()).toContain('Konfirmasi password harus sama dengan password baru.')

    expect(fetchPalsu).toHaveBeenCalledTimes(1)
  })

  it('mengirim PUT /auth/password lalu mengosongkan form saat berhasil', async () => {
    const fetchPalsu = vi
      .fn<FetchPalsu>()
      .mockResolvedValueOnce(amplop(profilContoh))
      .mockResolvedValueOnce(amplop(null))
    const wrapper = await pasang(fetchPalsu)
    await wrapper.find('#profil-password-lama').setValue('rahasia123')
    await wrapper.find('#profil-password-baru').setValue('passwordBaru1')
    await wrapper.find('#profil-password-konfirmasi').setValue('passwordBaru1')

    await wrapper.find('[data-uji=form-password]').trigger('submit')
    await flushPromises()

    const [url, init] = fetchPalsu.mock.calls[1]!
    expect(url).toMatch(/\/auth\/password$/)
    expect(init!.method).toBe('PUT')
    expect(JSON.parse(init!.body as string)).toEqual({
      passwordLama: 'rahasia123',
      passwordBaru: 'passwordBaru1',
    })
    expect((wrapper.find('#profil-password-lama').element as HTMLInputElement).value).toBe('')
  })

  it('menampilkan pesan 400 dari backend saat password lama salah', async () => {
    const fetchPalsu = vi
      .fn<FetchPalsu>()
      .mockResolvedValueOnce(amplop(profilContoh))
      .mockResolvedValueOnce(galat(400, 'Password lama tidak sesuai'))
    const wrapper = await pasang(fetchPalsu)
    await wrapper.find('#profil-password-lama').setValue('salahsalah')
    await wrapper.find('#profil-password-baru').setValue('passwordBaru1')
    await wrapper.find('#profil-password-konfirmasi').setValue('passwordBaru1')

    await wrapper.find('[data-uji=form-password]').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[data-uji=galat-password]').text()).toBe('Password lama tidak sesuai')
  })

  it('menampilkan galat dan tombol coba lagi saat profil gagal dimuat', async () => {
    const fetchPalsu = vi
      .fn<FetchPalsu>()
      .mockResolvedValue(galat(500, 'Terjadi kesalahan pada server.'))
    const wrapper = await pasang(fetchPalsu)

    expect(wrapper.text()).toContain('Profil gagal dimuat')
    expect(wrapper.text()).toContain('Coba lagi')
  })
})
