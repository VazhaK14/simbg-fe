import { requestMbg2 } from './client'
import { sekolahRingkasanSchema, sekolahDetailSchema, opsiOperatorSchema } from './schema'
import type { Jenjang, SekolahForm, StatusMitra } from '../types/api'

export interface FilterSekolah {
  statusMitra: StatusMitra | ''
  jenjang: Jenjang | ''
  q: string
}

export const ambilDaftarSekolah = (filter: FilterSekolah) =>
  requestMbg2({ path: '/sekolah', schema: sekolahRingkasanSchema.array(), query: { ...filter } })

export const ambilDetailSekolah = (id: string) =>
  requestMbg2({ path: `/sekolah/${id}`, schema: sekolahDetailSchema })

export const ambilOpsiOperator = () =>
  requestMbg2({ path: '/sekolah/opsi-operator', schema: opsiOperatorSchema.array() })

const operatorKeNull = (id: string) => (id.trim() === '' ? null : id)

export const buatSekolah = (form: SekolahForm) =>
  requestMbg2({
    path: '/sekolah/create',
    schema: sekolahDetailSchema,
    method: 'POST',
    body: { ...form, operatorSekolahId: operatorKeNull(form.operatorSekolahId) },
  })

export const ubahSekolah = (id: string, form: Omit<SekolahForm, 'npsn'>) =>
  requestMbg2({
    path: '/sekolah/update',
    schema: sekolahDetailSchema,
    method: 'PUT',
    body: { id, ...form, operatorSekolahId: operatorKeNull(form.operatorSekolahId) },
  })

export const nonaktifkanSekolah = (id: string) =>
  requestMbg2({ path: `/sekolah/${id}/nonaktifkan`, schema: sekolahDetailSchema, method: 'DELETE' })
