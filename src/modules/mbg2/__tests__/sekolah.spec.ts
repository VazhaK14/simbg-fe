import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { hapusSesi, simpanSesi } from '@/modules/profile/session'

function masuk(role: string) {
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 }))
  simpanSesi({
    token: `a.${payload}.c`,
    tokenType: 'Bearer',
    id: 'USR0001',
    username: 'uji',
    nama: 'Pengguna Uji',
    role: role as never,
    roleLabel: role,
  })
}

function amplop(data: unknown, status = 200) {
  return {
    ok: status < 400,
    status,
    json: async () => ({ status, message: 'ok', timestamp: '2026-11-25 10:00:00', data }),
  }
}

const detail = {
  id: 'SKL0001',
  npsn: '12345678',
  namaSekolah: 'SD Negeri 1',
  jenjang: 'SD',
  statusMitra: 'AKTIF',
  operatorSekolahId: null,
  namaOperator: '-',
  provinsi: 'Jawa Barat',
  kota: 'Bandung',
  kecamatan: 'Coblong',
  desa: 'Dago',
  jalan: 'Jl. Dago 1',
  namaKepalaSekolah: 'Bu Ani',
  teleponSekolah: '08123456789',
  tanggalBergabung: '2026-01-01',
  createdAt: '2026-11-20T08:00:00',
  updatedAt: '2026-11-20T08:00:00',
  rombel: [],
}

function pasangFetch(opsiOperator: () => Promise<unknown>) {
  const fetchPalsu = vi.fn<(url: string) => Promise<unknown>>(async (url) => {
    if (url.includes('/sekolah/opsi-operator')) {
      return opsiOperator()
    }
    if (url.includes('/sekolah/SKL0001')) {
      return amplop({ ...detail, operatorSekolahId: 'USR0009', namaOperator: 'Operator Dua' })
    }
    return amplop([])
  })
  vi.stubGlobal('fetch', fetchPalsu)
  return fetchPalsu
}

async function pasangForm(mode: 'tambah' | 'ubah', id?: string) {
  masuk('ADMIN')
  const { default: SekolahFormView } = await import('../views/SekolahFormView.vue')
  const wrapper = mount(SekolahFormView, {
    props: { mode, id },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })
  await flushPromises()
  return wrapper
}

describe('operator sekolah pada form sekolah', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    hapusSesi()
  })

  it('dropdown operator berisi akun operator aktif dan bersifat opsional', async () => {
    pasangFetch(async () =>
      amplop([
        { id: 'USR0008', nama: 'Operator Satu' },
        { id: 'USR0009', nama: 'Operator Dua' },
      ]),
    )
    const wrapper = await pasangForm('tambah')
    const pilihan = wrapper.find('#operatorSekolah')
    expect(pilihan.exists()).toBe(true)
    expect(pilihan.attributes('disabled')).toBeUndefined()
    const teks = pilihan.text()
    expect(teks).toContain('Tanpa operator')
    expect(teks).toContain('Operator Satu')
    expect(teks).toContain('Operator Dua')
  })

  it('dropdown dinonaktifkan dengan pesan jika daftar operator gagal dimuat', async () => {
    pasangFetch(async () => amplop(null, 500))
    const wrapper = await pasangForm('tambah')
    expect(wrapper.find('#operatorSekolah').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-uji="info-operator"]').text()).toContain('tidak dapat dimuat')
  })

  it('form ubah memilih operator yang tersimpan', async () => {
    pasangFetch(async () => amplop([{ id: 'USR0008', nama: 'Operator Satu' }]))
    const wrapper = await pasangForm('ubah', 'SKL0001')
    const pilihan = wrapper.find('#operatorSekolah').element as HTMLSelectElement
    expect(pilihan.value).toBe('USR0009')
    expect(wrapper.find('#operatorSekolah').text()).toContain('Operator Dua')
  })
})

describe('detail sekolah', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    hapusSesi()
  })

  it('menampilkan nama operator atau tanda strip jika belum ada', async () => {
    masuk('ADMIN')
    const { default: SekolahDetailView } = await import('../views/SekolahDetailView.vue')
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => amplop(detail)),
    )
    const wrapper = mount(SekolahDetailView, {
      props: { id: 'SKL0001' },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })
    await flushPromises()
    expect(wrapper.find('[data-uji="operator-sekolah"]').text()).toBe('-')
  })
})
