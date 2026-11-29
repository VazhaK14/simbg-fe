import type { ZodType } from 'zod'
import { env } from '@/lib/env'
import { buatHttp } from '@/shared/api/http'
import { ambilToken, tolakSesi } from '@/modules/profile/session'

const opsi = { token: ambilToken, saatTidakSah: tolakSesi }

const request = buatHttp(env.MBG1_BASE_URL, opsi)

// Alamat dasar boleh berakhiran /api (.env tim) atau tidak.
const baseSudahApi = /\/api\/?$/.test(env.MBG1_BASE_URL)

// Ringkasan Beranda dilayani HomeController di akar backend ("/"), bukan di /api.
// Kalau alamat dasar berakhiran /api, jalur "/" menjadi ".../api/" (404), jadi
// untuk jalur akar dipakai alamat dasar tanpa /api.
const requestAkar = baseSudahApi
  ? buatHttp(env.MBG1_BASE_URL.replace(/\/api\/?$/, ''), opsi)
  : request

export function requestMbg1<T extends ZodType>(options: Parameters<typeof request<T>>[0]) {
  if (options.path === '/') return requestAkar(options)

  const path = baseSudahApi ? options.path.replace(/^\/?api(?=\/|$)/, '') : options.path
  return request({ ...options, path })
}