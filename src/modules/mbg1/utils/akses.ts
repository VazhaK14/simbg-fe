import { computed } from 'vue'
import { useSesi } from '@/modules/profile/session'

export const ROLE_HOME = ['ADMIN', 'AHLI_GIZI', 'KEPALA_SPPG', 'PETUGAS_SPPG', 'KOORDINATOR_BGN'] as const
export const ROLE_LIHAT_KELOMPOK = ROLE_HOME

// GET /api/bahan-baku mengizinkan kelima role MBG1.
export const ROLE_LIHAT_BAHAN = ROLE_HOME
// GET /api/bahan-baku/{id} lebih terbatas menurut SecurityConfig Backend.
export const ROLE_DETAIL_BAHAN = ['ADMIN', 'PETUGAS_SPPG', 'AHLI_GIZI'] as const
export const ROLE_KELOLA_BAHAN = ['ADMIN', 'PETUGAS_SPPG'] as const

export const ROLE_LIHAT_RESEP = ['ADMIN', 'AHLI_GIZI', 'KEPALA_SPPG'] as const
export const ROLE_KELOLA_RESEP = ['ADMIN', 'AHLI_GIZI'] as const
export const ROLE_LIHAT_MENU = ['ADMIN', 'AHLI_GIZI', 'KEPALA_SPPG', 'PETUGAS_SPPG'] as const
export const ROLE_KELOLA_MENU = ['ADMIN', 'AHLI_GIZI'] as const
export const ROLE_REVIEW_MENU = ['ADMIN', 'KEPALA_SPPG'] as const
export const ROLE_STATISTIK = ['ADMIN', 'KEPALA_SPPG', 'KOORDINATOR_BGN'] as const
export const ROLE_ATUR_SEKOLAH = ['ADMIN', 'KEPALA_SPPG'] as const

export function boleh(role: string | null | undefined, roles: readonly string[]): boolean {
  return !!role && roles.includes(role)
}

export function useAksesMbg1() {
  const { pengguna } = useSesi()
  const role = computed(() => pengguna.value?.role ?? null)
  return { role, bisa: (roles: readonly string[]) => boleh(role.value, roles) }
}
