import { requestMbg2 } from './client'
import { homeSchema } from './schema'

export const ambilRingkasanHome = () => requestMbg2({ path: '/home', schema: homeSchema })
