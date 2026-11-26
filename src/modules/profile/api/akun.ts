import { requestProfile } from './client'
import { akunDiubahSchema, akunSchema, hasilKosongSchema } from './schema'
import type { AkunDiubah, Role } from '../types'

export interface FilterAkun {
  role: Role | ''
  q: string
}

export interface BodyBuatAkun {
  username: string
  password: string
  nama: string
  role: Role
  dapurId?: string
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

/** Backend mengembalikan daftar berisi satu akun, jadi elemen pertama yang dipakai. */
export const ubahAkun = async (id: string, body: BodyUbahAkun): Promise<AkunDiubah> => {
  const hasil = await requestProfile({
    path: `/akun/${encodeURIComponent(id)}`,
    schema: akunDiubahSchema.array().min(1),
    method: 'PUT',
    body,
  })
  return hasil[0]!
}

/** Backend mengembalikan daftar kosong, jadi tidak ada data akun yang diterima. */
export const nonaktifkanAkun = async (id: string): Promise<void> => {
  await requestProfile({
    path: `/akun/${encodeURIComponent(id)}`,
    schema: hasilKosongSchema,
    method: 'DELETE',
  })
}
