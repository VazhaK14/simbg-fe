import { http } from '@/shared/api/http'
import type { Jenjang, SekolahDetail, SekolahForm, SekolahRingkasan, StatusMitra } from '@/modules/mbg2/types/api'

export interface FilterSekolah {
  statusMitra: StatusMitra | ''
  jenjang: Jenjang | ''
  q: string
}

export const ambilDaftarSekolah = (filter: FilterSekolah) =>
  http.get<SekolahRingkasan[]>('/sekolah', { ...filter })

export const ambilDetailSekolah = (id: string) => http.get<SekolahDetail>(`/sekolah/${id}`)

export const buatSekolah = (form: SekolahForm) => http.post<SekolahDetail>('/sekolah/create', form)

export const ubahSekolah = (id: string, form: Omit<SekolahForm, 'npsn'>) =>
  http.put<SekolahDetail>('/sekolah/update', { id, ...form })

export const nonaktifkanSekolah = (id: string) =>
  http.delete<SekolahDetail>(`/sekolah/${id}/nonaktifkan`)
