import { beforeEach, describe, expect, it } from 'vitest'
import {
  ambilToken,
  bacaKedaluwarsa,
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
    localStorage.clear()
    hapusSesi()
  })

  it('menyimpan token dan data pengguna setelah login', () => {
    simpanSesi(hasilLogin(buatToken(detikDepan())))

    expect(sudahLogin()).toBe(true)
    expect(ambilToken()).toContain('eyJ')
    expect(useSesi().pengguna.value).toMatchObject({ username: 'admin', role: 'ADMIN' })
    expect(localStorage.getItem('simbg.sesi')).toContain('Administrator')
  })

  it('menghapus sesi saat keluar', () => {
    simpanSesi(hasilLogin(buatToken(detikDepan())))
    hapusSesi()

    expect(sudahLogin()).toBe(false)
    expect(ambilToken()).toBeNull()
    expect(localStorage.getItem('simbg.sesi')).toBeNull()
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

  it('membaca waktu kedaluwarsa dari token', () => {
    expect(bacaKedaluwarsa(buatToken(123))).toBe(123)
    expect(bacaKedaluwarsa(buatToken())).toBeUndefined()
    expect(bacaKedaluwarsa('bukan-token')).toBeUndefined()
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

  it('tidak mengizinkan ubah atau nonaktifkan akun ADMIN atau akun nonaktif', () => {
    expect(akunDapatDiubah({ role: 'ADMIN', status: 'ACTIVE' })).toBe(false)
    expect(akunDapatDiubah({ role: 'AHLI_GIZI', status: 'INACTIVE' })).toBe(false)
    expect(akunDapatDiubah({ role: 'AHLI_GIZI', status: 'ACTIVE' })).toBe(true)
  })
})
