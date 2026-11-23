import { requestMbg2 } from './client'
import { rombelRingkasanSchema, rombelDetailSchema } from './schema'
import type { RombelForm, StatusRombel } from '../types/api'

export const ambilDaftarRombel = (status: StatusRombel | '' = '') =>
  requestMbg2({ path: '/rombel', schema: rombelRingkasanSchema.array(), query: { status } })

export const ambilRombelTersedia = () =>
  requestMbg2({ path: '/rombel/tersedia', schema: rombelRingkasanSchema.array() })

export const ambilDetailRombel = (id: string) =>
  requestMbg2({ path: `/rombel/${id}`, schema: rombelDetailSchema })

export const buatRombel = (form: RombelForm) =>
  requestMbg2({
    path: '/rombel/create',
    schema: rombelDetailSchema,
    method: 'POST',
    body: {
      sekolahId: form.sekolahId,
      namaRombel: form.namaRombel,
      tingkat: form.tingkat,
      tahunAjaran: form.tahunAjaran,
      kuotaPenerima: form.kuotaPenerima,
    },
  })

export const ubahRombel = (id: string, kuotaPenerima: number, status: StatusRombel) =>
  requestMbg2({
    path: '/rombel/update',
    schema: rombelDetailSchema,
    method: 'PUT',
    body: { id, kuotaPenerima, status },
  })
