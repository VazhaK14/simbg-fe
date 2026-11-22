import { http } from '@/shared/api/http'
import type { Home } from '@/modules/mbg2/types/api'

export const ambilRingkasanHome = () => http.get<Home>('/home')
