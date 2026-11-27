import { requestMbg2 } from './client'
import { wilayahSchema } from './schema'

export const ambilProvinsi = () =>
  requestMbg2({ path: '/wilayah/provinces', schema: wilayahSchema.array() })
export const ambilKota = (kodeProvinsi: string) =>
  requestMbg2({ path: `/wilayah/regencies/${kodeProvinsi}`, schema: wilayahSchema.array() })
export const ambilKecamatan = (kodeKota: string) =>
  requestMbg2({ path: `/wilayah/districts/${kodeKota}`, schema: wilayahSchema.array() })
export const ambilDesa = (kodeKecamatan: string) =>
  requestMbg2({ path: `/wilayah/villages/${kodeKecamatan}`, schema: wilayahSchema.array() })
