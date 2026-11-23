import { env } from '@/lib/env'
import { buatHttp } from '@/shared/api/http'
import { MODULE_API_PATH } from '../const'
import { daftarSchema } from './schema'

const request = buatHttp(env.MBG4_BASE_URL)

export function fetchList(signal?: AbortSignal) {
  return request({ path: MODULE_API_PATH, schema: daftarSchema, signal })
}
