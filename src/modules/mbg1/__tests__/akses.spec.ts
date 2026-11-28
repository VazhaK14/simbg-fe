import { describe, expect, it } from 'vitest'
import { boleh, ROLE_HOME, ROLE_LIHAT_BAHAN, ROLE_DETAIL_BAHAN, ROLE_KELOLA_BAHAN, ROLE_LIHAT_RESEP, ROLE_KELOLA_RESEP, ROLE_LIHAT_MENU, ROLE_REVIEW_MENU, ROLE_STATISTIK } from '../utils/akses'
import { mbg1Module } from '../module'

describe('akses SIMBG 1', () => {
  it('mengizinkan semua role yang diizinkan Backend melihat daftar bahan baku', () => {
    expect(['ADMIN', 'AHLI_GIZI', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'KOORDINATOR_BGN']
      .every(role => boleh(role, ROLE_LIHAT_BAHAN))).toBe(true)
  })
  it('membatasi detail bahan baku sesuai izin endpoint Backend', () => {
    expect(['ADMIN', 'PETUGAS_SPPG', 'AHLI_GIZI']
      .every(role => boleh(role, ROLE_DETAIL_BAHAN))).toBe(true)
    expect(boleh('KEPALA_SPPG', ROLE_DETAIL_BAHAN)).toBe(false)
    expect(boleh('KOORDINATOR_BGN', ROLE_DETAIL_BAHAN)).toBe(false)
  })
  it('membatasi pengelolaan bahan baku kepada ADMIN dan PETUGAS_SPPG', () => {
    expect(boleh('AHLI_GIZI', ROLE_KELOLA_BAHAN)).toBe(false)
    expect(boleh('PETUGAS_SPPG', ROLE_KELOLA_BAHAN)).toBe(true)
  })
  it('membatasi resep kepada ADMIN, AHLI_GIZI, dan KEPALA_SPPG untuk baca', () => {
    expect(['ADMIN','AHLI_GIZI','KEPALA_SPPG'].every(role => boleh(role, ROLE_LIHAT_RESEP))).toBe(true)
    expect(boleh('PETUGAS_SPPG', ROLE_LIHAT_RESEP)).toBe(false)
    expect(boleh('KEPALA_SPPG', ROLE_KELOLA_RESEP)).toBe(false)
  })
  it('menerapkan role halaman menu dan statistik sesuai PBI', () => {
    expect(boleh('PETUGAS_SPPG', ROLE_LIHAT_MENU)).toBe(true)
    expect(boleh('KEPALA_SPPG', ROLE_REVIEW_MENU)).toBe(true)
    expect(boleh('AHLI_GIZI', ROLE_STATISTIK)).toBe(false)
  })
  it('menampilkan navigasi modul SIMBG 1 dengan tujuan yang benar', () => {
    const links = mbg1Module.navigation.flatMap(group => group.items)
    expect(links.map(link => link.to)).toContain('/mbg1/bahan-baku')
    expect(links.map(link => link.to)).toContain('/mbg1/resep')
    expect(links.map(link => link.to)).toContain('/mbg1/menu-siklus')
    expect(ROLE_HOME).toContain('KOORDINATOR_BGN')
  })
})
