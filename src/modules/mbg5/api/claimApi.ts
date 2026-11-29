import { z } from 'zod'
import { requestFileMbg5, requestMbg5 } from './api'
import {
  buktiPengeluaranSchema,
  itemKlaimSchema,
  klaimSchema,
  pesananSchema,
  type ItemKlaimMasukan,
  type KlaimBaru,
  type KlaimMasukan,
  type StatusKlaim,
} from './claimSchema'

function pathKlaim(id: string) {
  return '/claim/' + encodeURIComponent(id)
}

function pathItem(claimId: string) {
  return pathKlaim(claimId) + '/item'
}

function pathBukti(claimId: string, itemId: string) {
  return pathItem(claimId) + '/' + encodeURIComponent(itemId) + '/bukti'
}

export function ambilDaftarKlaim(signal: AbortSignal) {
  return requestMbg5({ path: '/claim', schema: klaimSchema.array(), signal })
}

export function ambilKlaim(id: string, signal: AbortSignal) {
  return requestMbg5({ path: pathKlaim(id), schema: klaimSchema, signal })
}

export function tambahKlaim(body: KlaimBaru, signal: AbortSignal) {
  return requestMbg5({ path: '/claim', method: 'POST', schema: klaimSchema, body, signal })
}

export function ubahKlaim(id: string, body: KlaimMasukan, signal: AbortSignal) {
  return requestMbg5({ path: pathKlaim(id), method: 'PUT', schema: klaimSchema, body, signal })
}

export function ubahStatusKlaim(
  id: string,
  body: { status: StatusKlaim; rejectedReason?: string },
  signal: AbortSignal,
) {
  return requestMbg5({
    path: pathKlaim(id) + '/status',
    method: 'PATCH',
    schema: klaimSchema,
    body,
    signal,
  })
}

export function simpanItemKlaim(
  claimId: string,
  itemId: string | undefined,
  body: ItemKlaimMasukan,
  signal: AbortSignal,
) {
  return requestMbg5({
    path: itemId ? pathItem(claimId) + '/' + encodeURIComponent(itemId) : pathItem(claimId),
    method: itemId ? 'PUT' : 'POST',
    schema: itemKlaimSchema,
    body,
    signal,
  })
}

export function ambilDaftarPesanan(dapurId: string, signal: AbortSignal) {
  return requestMbg5({
    path: '/pesanan',
    query: { dapurId },
    schema: pesananSchema.array(),
    signal,
  })
}

export function ambilPesanan(id: string, signal: AbortSignal) {
  return requestMbg5({ path: '/pesanan/' + encodeURIComponent(id), schema: pesananSchema, signal })
}

export function unggahBukti(claimId: string, itemId: string, file: File, signal: AbortSignal) {
  const body = new FormData()
  body.append('file', file)
  return requestMbg5({
    path: pathBukti(claimId, itemId),
    method: 'POST',
    schema: buktiPengeluaranSchema,
    body,
    signal,
  })
}

export function hapusBukti(claimId: string, itemId: string, buktiId: string, signal: AbortSignal) {
  return requestMbg5({
    path: pathBukti(claimId, itemId) + '/' + encodeURIComponent(buktiId),
    method: 'DELETE',
    schema: z.null(),
    signal,
  })
}

export function ambilFileBukti(
  claimId: string,
  itemId: string,
  buktiId: string,
  signal: AbortSignal,
) {
  return requestFileMbg5(
    pathBukti(claimId, itemId) + '/' + encodeURIComponent(buktiId) + '/file',
    signal,
  )
}
