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

export function akunDapatDiubah(
  akun: Pick<Akun, 'id' | 'username' | 'status'>,
  idPengguna: string | undefined,
): boolean {
  return akun.status === 'ACTIVE' && akun.username !== 'dummy_admin' && akun.id !== idPengguna
}

/** Hanya path internal yang dipakai sebagai tujuan setelah login, agar tidak menjadi open redirect. */
export function tujuanAman(nilai: unknown): string {
  return typeof nilai === 'string' && /^\/(?![/\\])/.test(nilai) ? nilai : '/'
}
