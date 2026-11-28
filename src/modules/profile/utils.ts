import type { Akun, Role, StatusAkun } from './types'

export const labelRole: Record<Role, string> = {
  ADMIN: 'Administrator',
  KOORDINATOR_BGN: 'Koordinator BGN',
  KEPALA_SPPG: 'Kepala SPPG',
  AHLI_GIZI: 'Ahli Gizi',
  PETUGAS_SPPG: 'Petugas SPPG',
  OPERATOR_SEKOLAH: 'Operator Sekolah',
}

export const labelStatusAkun: Record<StatusAkun, string> = {
  ACTIVE: 'Aktif',
  INACTIVE: 'Nonaktif',
}

/**
 * Akun ADMIN hanya bisa dibuat oleh seeder (POST /api/akun menolak role ADMIN, dan form Ubah
 * tidak menawarkan ADMIN), jadi setiap akun ADMIN diperlakukan sebagai admin seeder yang tidak
 * punya aksi Ubah maupun Nonaktifkan (PBI-FE-PR-06, PBI-FE-PR-07).
 */
export function akunAdminSeeder(akun: Pick<Akun, 'role'>): boolean {
  return akun.role === 'ADMIN'
}

/** Aksi Ubah dan Nonaktifkan hanya untuk akun aktif selain admin seeder dan akun sendiri. */
export function akunDapatDiubah(
  akun: Pick<Akun, 'id' | 'role' | 'status'>,
  idPengguna: string | undefined,
): boolean {
  return akun.status === 'ACTIVE' && !akunAdminSeeder(akun) && akun.id !== idPengguna
}

/** Hanya path internal yang dipakai sebagai tujuan setelah login, agar tidak menjadi open redirect. */
export function tujuanAman(nilai: unknown): string {
  return typeof nilai === 'string' && /^\/(?![/\\])/.test(nilai) ? nilai : '/'
}
