import { beforeEach, describe, expect, it } from 'vitest'
import {
  ambilToken,
  hapusSesi,
  perannyaSalahSatu,
  simpanSesi,
  sudahLogin,
  useSesi,
} from '../session'
import { akunDapatDiubah, tujuanAman } from '../utils'
import type { HasilLogin } from '../types'

function buatToken(exp?: number): string {
  const payload = btoa(JSON.stringify(exp === undefined ? {} : { exp }))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  return `eyJhbGciOiJIUzI1NiJ9.${payload}.tanda-tangan`
}

function hasilLogin(token: string, role: HasilLogin['role'] = 'ADMIN'): HasilLogin {
  return {
    token,
    tokenType: 'Bearer',
    id: 'USR0001',
    username: 'admin',
    nama: 'Administrator',
    role,
    roleLabel: 'Administrator',
  }
}

const detikDepan = () => Math.floor(Date.now() / 1000) + 3600

describe('sesi login', () => {
  beforeEach(() => {
    sessionStorage.clear()
    hapusSesi()
  })

  it('menyimpan token dan data pengguna setelah login', () => {
    simpanSesi(hasilLogin(buatToken(detikDepan())))

    expect(sudahLogin()).toBe(true)
    expect(ambilToken()).toContain('eyJ')
    expect(useSesi().pengguna.value).toMatchObject({ username: 'admin', role: 'ADMIN' })
  })

  it('menghapus sesi saat keluar', () => {
    simpanSesi(hasilLogin(buatToken(detikDepan())))
    hapusSesi()

    expect(sudahLogin()).toBe(false)
    expect(ambilToken()).toBeNull()
  })

  it('menganggap token kedaluwarsa sebagai belum login', () => {
    simpanSesi(hasilLogin(buatToken(Math.floor(Date.now() / 1000) - 10)))

    expect(ambilToken()).toBeNull()
    expect(sudahLogin()).toBe(false)
  })

  it('mengenali role yang diizinkan', () => {
    simpanSesi(hasilLogin(buatToken(detikDepan()), 'KEPALA_SPPG'))

    expect(perannyaSalahSatu(['ADMIN'])).toBe(false)
    expect(perannyaSalahSatu(['ADMIN', 'KEPALA_SPPG'])).toBe(true)
  })
})

describe('utilitas akun', () => {
  it('hanya menerima tujuan login berupa path internal', () => {
    expect(tujuanAman('/akun')).toBe('/akun')
    expect(tujuanAman('/akun?q=a')).toBe('/akun?q=a')
    expect(tujuanAman('//situs-lain.example')).toBe('/')
    expect(tujuanAman('https://situs-lain.example')).toBe('/')
    expect(tujuanAman(undefined)).toBe('/')
  })

  it('hanya mengizinkan ubah akun aktif selain akun sendiri dan akun admin seeder', () => {
    const akun = { id: 'USR0002', username: 'admin_lain', status: 'ACTIVE' } as const

    expect(akunDapatDiubah(akun, 'USR0001')).toBe(true)
    expect(akunDapatDiubah(akun, 'USR0002')).toBe(false)
    expect(akunDapatDiubah({ ...akun, username: 'dummy_admin' }, 'USR0001')).toBe(false)
    expect(akunDapatDiubah({ ...akun, status: 'INACTIVE' }, 'USR0001')).toBe(false)
  })
})
