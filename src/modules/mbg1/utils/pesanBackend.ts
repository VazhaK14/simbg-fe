// Mengambil pesan asli dari Backend untuk ditampilkan ke pengguna
// (mis. 400 tanggal duplikat, 409 status tidak sesuai, 403 akses ditolak).
// Urutan: payload.message, payload.data.message, response.data.message,
// lalu getErrorMessage sebagai cadangan terakhir.

import { getErrorMessage } from '@/lib/errorHandler'

export function ambilPesanBackend(cause: unknown): string {
  if (cause && typeof cause === 'object') {
    const error = cause as {
      payload?: { message?: unknown; data?: { message?: unknown } }
      response?: { data?: { message?: unknown } }
    }

    const kandidat = [
      error.payload?.message,
      error.payload?.data?.message,
      error.response?.data?.message,
    ]

    const pesan = kandidat.find((v) => typeof v === 'string' && v.trim() !== '')
    if (typeof pesan === 'string') return pesan
  }

  return getErrorMessage(cause)
}