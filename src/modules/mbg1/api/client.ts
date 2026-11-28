import type { ZodType } from 'zod'
import { env } from '@/lib/env'
import { buatHttp } from '@/shared/api/http'
import { ambilToken, tolakSesi } from '@/modules/profile/session'

const request = buatHttp(env.MBG1_BASE_URL, { token: ambilToken, saatTidakSah: tolakSesi })


const baseSudahApi = /\/api\/?$/.test(env.MBG1_BASE_URL)

export function requestMbg1<T extends ZodType>(options: Parameters<typeof request<T>>[0]) {
  const path = baseSudahApi ? options.path.replace(/^\/?api(?=\/|$)/, '') : options.path
  return request({ ...options, path })
}