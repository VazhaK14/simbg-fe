import type { Role, StatusAkun } from './types'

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

/** Role yang boleh dipilih admin saat membuat atau mengubah akun (ADMIN tidak termasuk). */
export const roleDapatDipilih: Role[] = [
  'KOORDINATOR_BGN',
  'KEPALA_SPPG',
  'AHLI_GIZI',
  'PETUGAS_SPPG',
  'OPERATOR_SEKOLAH',
]

/** Role yang terikat pada satu dapur sehingga wajib memiliki dapurId. */
export const roleTerikatDapur: Role[] = ['KEPALA_SPPG', 'AHLI_GIZI', 'PETUGAS_SPPG']

export const roleButuhDapur = (role: Role | ''): boolean =>
  role !== '' && roleTerikatDapur.includes(role)

export const opsiRole = roleDapatDipilih.map((nilai) => ({ nilai, label: labelRole[nilai] }))

/** Akun ADMIN berasal dari seeder, sehingga tidak boleh diubah atau dinonaktifkan. */
export function akunDapatDiubah(akun: { role: Role; status: StatusAkun }): boolean {
  return akun.role !== 'ADMIN' && akun.status === 'ACTIVE'
}

/** Hanya path internal yang dipakai sebagai tujuan setelah login, agar tidak menjadi open redirect. */
export function tujuanAman(nilai: unknown): string {
  return typeof nilai === 'string' && /^\/(?![/\\])/.test(nilai) ? nilai : '/'
}
