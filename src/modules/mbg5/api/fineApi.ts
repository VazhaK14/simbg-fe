import { requestMbg5 } from './api'
import {
  dendaInsidenSchema,
  laporanInsidenSchema,
  type DendaBaru,
  type PerubahanStatusDenda,
} from './fineSchema'

export function ambilDaftarLaporanInsiden(signal: AbortSignal) {
  return requestMbg5({ path: '/insiden', schema: laporanInsidenSchema.array(), signal })
}

export function ambilLaporanInsiden(id: string, signal: AbortSignal) {
  return requestMbg5({
    path: '/insiden/' + encodeURIComponent(id),
    schema: laporanInsidenSchema,
    signal,
  })
}

export function ambilDaftarDenda(signal: AbortSignal) {
  return requestMbg5({ path: '/denda', schema: dendaInsidenSchema.array(), signal })
}

export function ambilDenda(id: string, signal: AbortSignal) {
  return requestMbg5({
    path: '/denda/' + encodeURIComponent(id),
    schema: dendaInsidenSchema,
    signal,
  })
}

export function tetapkanDenda(body: DendaBaru, signal: AbortSignal) {
  return requestMbg5({ path: '/denda', method: 'POST', schema: dendaInsidenSchema, body, signal })
}

export function ubahStatusDenda(id: string, body: PerubahanStatusDenda, signal: AbortSignal) {
  return requestMbg5({
    path: '/denda/' + encodeURIComponent(id) + '/status',
    method: 'PATCH',
    schema: dendaInsidenSchema,
    body,
    signal,
  })
}
