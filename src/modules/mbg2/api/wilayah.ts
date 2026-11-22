import { http } from '@/shared/api/http'
import type { Wilayah } from '@/modules/mbg2/types/api'

export const ambilProvinsi = () => http.get<Wilayah[]>('/wilayah/provinces')
export const ambilKota = (kodeProvinsi: string) => http.get<Wilayah[]>(`/wilayah/regencies/${kodeProvinsi}`)
export const ambilKecamatan = (kodeKota: string) => http.get<Wilayah[]>(`/wilayah/districts/${kodeKota}`)
export const ambilDesa = (kodeKecamatan: string) => http.get<Wilayah[]>(`/wilayah/villages/${kodeKecamatan}`)
