export const ROLE_LIHAT_SEKOLAH = [
  'ADMIN',
  'KOORDINATOR_BGN',
  'OPERATOR_SEKOLAH',
  'KEPALA_SPPG',
] as const
export const ROLE_KELOLA_SEKOLAH = ['ADMIN', 'KOORDINATOR_BGN'] as const
export const ROLE_LIHAT_ROMBEL = ['ADMIN', 'KOORDINATOR_BGN', 'OPERATOR_SEKOLAH'] as const
export const ROLE_KELOLA_ROMBEL = ['ADMIN', 'KOORDINATOR_BGN'] as const
export const ROLE_LIHAT_PENERIMA = [
  'ADMIN',
  'KOORDINATOR_BGN',
  'OPERATOR_SEKOLAH',
  'AHLI_GIZI',
] as const
export const ROLE_ANTRIAN_PENERIMA = ['ADMIN', 'KOORDINATOR_BGN', 'OPERATOR_SEKOLAH'] as const
export const ROLE_KELOLA_PENERIMA = ['ADMIN', 'OPERATOR_SEKOLAH'] as const
export const ROLE_VERIFIKASI_PENERIMA = ['OPERATOR_SEKOLAH'] as const

export const ROLE_LIHAT_INSIDEN = [
  'ADMIN',
  'KOORDINATOR_BGN',
  'OPERATOR_SEKOLAH',
  'KEPALA_SPPG',
  'AHLI_GIZI',
] as const

export const ROLE_LAPOR_INSIDEN = ['ADMIN', 'OPERATOR_SEKOLAH'] as const
export const ROLE_TINJAU_INSIDEN = ['ADMIN', 'KOORDINATOR_BGN'] as const
export const ROLE_STATISTIK_INSIDEN = ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'] as const

export function boleh(role: string | null | undefined, daftar: readonly string[]): boolean {
  return role !== null && role !== undefined && daftar.includes(role)
}
