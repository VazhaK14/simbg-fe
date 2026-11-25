import { requestProfile } from './client'
import { akunSchema } from './schema'
import type { Role } from '../types'

export interface FilterAkun {
  role: Role | ''
  q: string
}

export interface BodyBuatAkun {
  username: string
  password: string
  nama: string
  role: Role
}

export interface BodyUbahAkun {
  nama: string
  role: Role
}

export const ambilDaftarAkun = (filter: FilterAkun, signal?: AbortSignal) =>
  requestProfile({ path: '/akun', schema: akunSchema.array(), query: { ...filter }, signal })

export const ambilDetailAkun = (id: string, signal?: AbortSignal) =>
  requestProfile({ path: `/akun/${encodeURIComponent(id)}`, schema: akunSchema, signal })

export const buatAkun = (body: BodyBuatAkun) =>
  requestProfile({ path: '/akun', schema: akunSchema, method: 'POST', body })

export const ubahAkun = (id: string, body: BodyUbahAkun) =>
  requestProfile({
    path: `/akun/${encodeURIComponent(id)}`,
    schema: akunSchema,
    method: 'PUT',
    body,
  })

export const nonaktifkanAkun = (id: string) =>
  requestProfile({
    path: `/akun/${encodeURIComponent(id)}`,
    schema: akunSchema,
    method: 'DELETE',
  })
