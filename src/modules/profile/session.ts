import { computed } from 'vue'
import {
  clearSession,
  currentToken,
  expireSession,
  renameUser,
  sessionUser,
  startSession,
} from '@/shared/auth/session'
import type { HasilLogin, Pengguna, Role } from './types'

export function simpanSesi(hasil: HasilLogin) {
  startSession(hasil.token, {
    id: hasil.id,
    nama: hasil.nama,
    role: hasil.role,
    username: hasil.username,
    roleLabel: hasil.roleLabel,
  })
}

export function perbaruiNama(nama: string) {
  renameUser(nama)
}

export function hapusSesi() {
  clearSession()
}

export function tolakSesi() {
  const token = currentToken()
  if (token) expireSession(token)
}

export function ambilToken(): string | null {
  return currentToken() ?? null
}

export function sudahLogin(): boolean {
  return ambilToken() !== null
}

export function perannyaSalahSatu(daftar: readonly string[]): boolean {
  const pengguna = sessionUser.value
  return pengguna !== undefined && sudahLogin() && daftar.includes(pengguna.role)
}

export function useSesi() {
  const pengguna = computed<Pengguna | null>(() => {
    const sesi = sessionUser.value
    if (!sesi) return null
    return {
      id: sesi.id,
      username: sesi.username ?? '',
      nama: sesi.nama,
      role: sesi.role as Role,
      roleLabel: sesi.roleLabel ?? sesi.role,
    }
  })
  return {
    pengguna,
    sudahLogin: computed(() => sessionUser.value !== undefined),
    simpanSesi,
    hapusSesi,
  }
}
