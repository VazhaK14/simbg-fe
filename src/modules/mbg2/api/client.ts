import { env } from '@/lib/env'
import { buatHttp } from '@/shared/api/http'

export const requestMbg2 = buatHttp(env.MBG2_BASE_URL)
