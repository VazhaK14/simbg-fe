import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { hapusSesi, simpanSesi } from '@/modules/profile/session'
import { grupNavigasiUntuk } from '@/components/elements/navigation'

function masuk(role: string) {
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

const labelUntuk = (role: string | null) =>
  grupNavigasiUntuk(role).flatMap((g) => g.items.map((i) => i.label))

describe('menu navigasi per peran', () => {
  it('operator sekolah melihat sekolah, rombel, dan penerima', () => {
    const label = labelUntuk('OPERATOR_SEKOLAH')
    expect(label).toEqual(expect.arrayContaining(['Home', 'Sekolah', 'Rombel', 'Penerima Manfaat']))
  })

  it('kepala SPPG tidak melihat rombel dan penerima', () => {
    const label = labelUntuk('KEPALA_SPPG')
    expect(label).toContain('Sekolah')
    expect(label).not.toContain('Rombel')
    expect(label).not.toContain('Penerima Manfaat')
  })

  it('ahli gizi hanya melihat penerima dan insiden pada grup data', () => {
    const label = labelUntuk('AHLI_GIZI')
    expect(label).not.toContain('Sekolah')
    expect(label).toContain('Penerima Manfaat')
  })
})

describe('guard halaman MBG2 per peran', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
  })
  afterEach(() => hapusSesi())

  it('belum login diarahkan ke login dengan query redirect', async () => {
    const { default: router } = await import('@/router')
    await router.push('/sekolah')
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/sekolah')
    await router.push('/')
    expect(router.currentRoute.value.name).toBe('login')
  })

  it('peran yang tidak berhak diarahkan ke 403', async () => {
    const { default: router } = await import('@/router')
    masuk('OPERATOR_SEKOLAH')
    await router.push('/sekolah/create')
    expect(router.currentRoute.value.path).toBe('/403')
    await router.push('/rombel/create')
    expect(router.currentRoute.value.path).toBe('/403')
    await router.push('/penerima/PNM0001/tolak')
    expect(router.currentRoute.value.name).toBe('penerima-tolak')
    await router.push('/penerima/antrian-verifikasi')
    expect(router.currentRoute.value.name).toBe('penerima-antrian')
    masuk('KOORDINATOR_BGN')
    await router.push('/penerima/create')
    expect(router.currentRoute.value.path).toBe('/403')
    masuk('AHLI_GIZI')
    await router.push('/penerima/antrian-verifikasi')
    expect(router.currentRoute.value.path).toBe('/403')
    await router.push('/rombel')
    expect(router.currentRoute.value.path).toBe('/403')
  })

  it('peran yang berhak dapat membuka halamannya', async () => {
    const { default: router } = await import('@/router')
    masuk('OPERATOR_SEKOLAH')
    await router.push('/penerima/PNM0001/verifikasi')
    expect(router.currentRoute.value.name).toBe('penerima-verifikasi')
    masuk('KOORDINATOR_BGN')
    await router.push('/sekolah/create')
    expect(router.currentRoute.value.name).toBe('sekolah-tambah')
    masuk('KEPALA_SPPG')
    await router.push('/sekolah')
    expect(router.currentRoute.value.name).toBe('sekolah')
  })
})

describe('tombol aksi per peran', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          status: 200,
          message: 'Success',
          timestamp: '2026-11-25 10:00:00',
          data: [],
        }),
      }),
    )
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    hapusSesi()
  })

  async function pasang(role: string) {
    masuk(role)
    const { default: SekolahListView } = await import('../views/SekolahListView.vue')
    const wrapper = mount(SekolahListView, { global: { stubs: { RouterLink: RouterLinkStub } } })
    await flushPromises()
    return wrapper
  }

  it('tombol Tambah Sekolah tampil untuk koordinator BGN', async () => {
    const wrapper = await pasang('KOORDINATOR_BGN')
    expect(wrapper.text()).toContain('Tambah Sekolah')
  })

  it('tombol Tambah Sekolah disembunyikan untuk operator sekolah dan kepala SPPG', async () => {
    expect((await pasang('OPERATOR_SEKOLAH')).text()).not.toContain('Tambah Sekolah')
    expect((await pasang('KEPALA_SPPG')).text()).not.toContain('Tambah Sekolah')
  })
})

describe('halaman awal per peran', () => {
  beforeEach(() => {
    localStorage.clear()
    hapusSesi()
  })
  afterEach(() => hapusSesi())

  it('home dapat dibuka peran yang berhak', async () => {
    const { default: router } = await import('@/router')
    masuk('AHLI_GIZI')
    await router.push('/403')
    await router.push('/')
    expect(router.currentRoute.value.name).toBe('home')
  })

  it('kepala SPPG dialihkan dari home ke daftar sekolah', async () => {
    const { default: router } = await import('@/router')
    masuk('KEPALA_SPPG')
    await router.push('/403')
    await router.push('/')
    expect(router.currentRoute.value.path).toBe('/sekolah')
  })

  it('petugas SPPG dialihkan dari home ke profil dan menu Home tidak tampil', async () => {
    const { default: router } = await import('@/router')
    masuk('PETUGAS_SPPG')
    await router.push('/403')
    await router.push('/')
    expect(router.currentRoute.value.path).toBe('/profil')
    expect(labelUntuk('PETUGAS_SPPG')).not.toContain('Home')
  })
})
