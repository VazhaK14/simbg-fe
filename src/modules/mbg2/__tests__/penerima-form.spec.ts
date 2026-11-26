import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { hapusSesi, simpanSesi } from '@/modules/profile/session'

function masuk(role: string) {
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 600 }))
  simpanSesi({
    token: `a.${payload}.c`,
    tokenType: 'Bearer',
    id: 'USR0005',
    username: 'uji',
    nama: 'Operator Uji',
    role: role as never,
    roleLabel: role,
  })
}

function amplop(data: unknown) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ status: 200, message: 'ok', timestamp: '2026-11-25 10:00:00', data }),
  }
}

const rombel = {
  id: 'RMB0001',
  sekolahId: 'SKL0001',
  namaSekolah: 'SD Negeri 1',
  namaRombel: 'Kelas 1A',
  tingkat: 1,
  tahunAjaran: '2026/2027',
  kuotaPenerima: 30,
  jumlahPenerimaTerdaftar: 10,
  sisaKuota: 20,
  status: 'AKTIF',
}

async function pasang(daftar: unknown[]) {
  masuk('OPERATOR_SEKOLAH')
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => amplop(daftar)),
  )
  const { default: PenerimaFormView } = await import('../views/PenerimaFormView.vue')
  const wrapper = mount(PenerimaFormView, {
    props: { mode: 'tambah' },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })
  await flushPromises()
  return wrapper
}

describe('form pendataan penerima baru', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    hapusSesi()
  })

  it('menampilkan pesan dan menonaktifkan Simpan jika tidak ada rombel tersedia', async () => {
    const wrapper = await pasang([])
    expect(wrapper.find('[data-uji="tanpa-rombel"]').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeDefined()
  })

  it('Simpan aktif dan tanpa pesan jika ada rombel tersedia', async () => {
    const wrapper = await pasang([rombel])
    expect(wrapper.find('[data-uji="tanpa-rombel"]').exists()).toBe(false)
    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeUndefined()
    expect(wrapper.find('#rombelId').text()).toContain('Kelas 1A')
  })
})
