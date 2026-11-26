import { computed } from 'vue'
import { useSesi } from '@/modules/profile/session'

export const ROLE_HOME = ['ADMIN', 'KOORDINATOR_BGN', 'OPERATOR_SEKOLAH', 'AHLI_GIZI'] as const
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
export const ROLE_AKTIVASI_PENERIMA = ['ADMIN', 'KOORDINATOR_BGN'] as const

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

export function halamanAwal(role: string | null | undefined): string {
  if (boleh(role, ROLE_HOME)) return '/mbg2'
  if (boleh(role, ROLE_LIHAT_SEKOLAH)) return '/mbg2/sekolah'
  return '/profil'
}

export function useAkses() {
  const { pengguna } = useSesi()
  const role = computed(() => pengguna.value?.role ?? null)
  return { role, bisa: (daftar: readonly string[]) => boleh(role.value, daftar) }
}
