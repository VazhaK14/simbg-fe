import { afterEach, beforeEach, describe, expect, it } from 'vitest'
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
