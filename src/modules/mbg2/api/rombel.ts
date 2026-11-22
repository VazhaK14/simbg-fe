import { http } from '@/shared/api/http'
import type { RombelDetail, RombelForm, RombelRingkasan, StatusRombel } from '@/modules/mbg2/types/api'

export const ambilDaftarRombel = (status: StatusRombel | '' = '') =>
  http.get<RombelRingkasan[]>('/rombel', { status })

export const ambilRombelTersedia = () => http.get<RombelRingkasan[]>('/rombel/tersedia')

export const ambilDetailRombel = (id: string) => http.get<RombelDetail>(`/rombel/${id}`)

export const buatRombel = (form: RombelForm) =>
  http.post<RombelDetail>('/rombel/create', {
    sekolahId: form.sekolahId,
    namaRombel: form.namaRombel,
    tingkat: form.tingkat,
    tahunAjaran: form.tahunAjaran,
    kuotaPenerima: form.kuotaPenerima,
  })

export const ubahRombel = (id: string, kuotaPenerima: number, status: StatusRombel) =>
  http.put<RombelDetail>('/rombel/update', { id, kuotaPenerima, status })
