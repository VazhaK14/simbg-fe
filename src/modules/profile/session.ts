import { computed, reactive } from 'vue'
import { z } from 'zod'
import { roleSchema } from './api/schema'
import type { HasilLogin, Pengguna } from './types'

const KUNCI_SESI = 'simbg.sesi'

const sesiSchema = z.object({
  token: z.string().min(1),
  pengguna: z.object({
    id: z.string(),
    username: z.string(),
    nama: z.string(),
    role: roleSchema,
    roleLabel: z.string(),
  }),
})

interface Sesi {
  token: string
  pengguna: Pengguna
}

/** Membaca waktu kedaluwarsa (detik) dari payload JWT; undefined jika tidak terbaca. */
export function bacaKedaluwarsa(token: string): number | undefined {
  try {
    const bagian = token.split('.')[1]
    if (!bagian) return undefined
    const base64 = bagian.replace(/-/g, '+').replace(/_/g, '/')
    const payload: unknown = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')))
    if (payload && typeof payload === 'object' && 'exp' in payload) {
      return typeof payload.exp === 'number' ? payload.exp : undefined
    }
  } catch {
    // Token yang tidak terbaca dianggap tidak punya waktu kedaluwarsa.
  }
  return undefined
}

function tokenMasihBerlaku(token: string, sekarang = Date.now()): boolean {
  const exp = bacaKedaluwarsa(token)
  return exp === undefined || exp * 1000 > sekarang
}

function bacaTersimpan(): Sesi | null {
  try {
    const mentah = localStorage.getItem(KUNCI_SESI)
    if (!mentah) return null
    const hasil = sesiSchema.safeParse(JSON.parse(mentah))
    if (!hasil.success || !tokenMasihBerlaku(hasil.data.token)) {
      localStorage.removeItem(KUNCI_SESI)
      return null
    }
    return hasil.data
  } catch {
    return null
  }
}

function tulisTersimpan(sesi: Sesi | null) {
  try {
    if (sesi) localStorage.setItem(KUNCI_SESI, JSON.stringify(sesi))
    else localStorage.removeItem(KUNCI_SESI)
  } catch {
    // Penyimpanan peramban bisa tidak tersedia; sesi tetap berlaku selama halaman terbuka.
  }
}

const state = reactive<{ sesi: Sesi | null }>({ sesi: bacaTersimpan() })

export function simpanSesi(hasil: HasilLogin) {
  const sesi: Sesi = {
    token: hasil.token,
    pengguna: {
      id: hasil.id,
      username: hasil.username,
      nama: hasil.nama,
      role: hasil.role,
      roleLabel: hasil.roleLabel,
    },
  }
  state.sesi = sesi
  tulisTersimpan(sesi)
}

export function perbaruiNama(nama: string) {
  if (!state.sesi) return
  state.sesi = { ...state.sesi, pengguna: { ...state.sesi.pengguna, nama } }
  tulisTersimpan(state.sesi)
}

export function hapusSesi() {
  state.sesi = null
  tulisTersimpan(null)
}

export function ambilToken(): string | null {
  const sesi = state.sesi
  if (!sesi) return null
  if (!tokenMasihBerlaku(sesi.token)) {
    hapusSesi()
    return null
  }
  return sesi.token
}

export function sudahLogin(): boolean {
  return ambilToken() !== null
}

export function perannyaSalahSatu(daftar: readonly string[]): boolean {
  const sesi = state.sesi
  return sesi !== null && sudahLogin() && daftar.includes(sesi.pengguna.role)
}

export function useSesi() {
  return {
    pengguna: computed(() => state.sesi?.pengguna ?? null),
    sudahLogin: computed(() => state.sesi !== null),
    simpanSesi,
    hapusSesi,
  }
}
