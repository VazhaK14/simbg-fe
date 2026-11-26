import type { z } from 'zod'
import type {
  akunDiubahSchema,
  akunSchema,
  loginSchema,
  penggunaSaatIniSchema,
  roleSchema,
  statusAkunSchema,
} from './api/schema'

export type Role = z.infer<typeof roleSchema>
export type StatusAkun = z.infer<typeof statusAkunSchema>
export type Akun = z.infer<typeof akunSchema>
export type AkunDiubah = z.infer<typeof akunDiubahSchema>
export type HasilLogin = z.infer<typeof loginSchema>
export type PenggunaSaatIni = z.infer<typeof penggunaSaatIniSchema>

export interface Pengguna {
  id: string
  username: string
  nama: string
  role: Role
  roleLabel: string
}

export interface FormAkun {
  username: string
  password: string
  nama: string
  role: Role | ''
  dapurId: string
}

export interface OpsiDapur {
  id: string
  nama: string
}
