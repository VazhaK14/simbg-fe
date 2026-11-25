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
