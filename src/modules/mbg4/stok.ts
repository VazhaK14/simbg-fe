export const formatJumlahStok = new Intl.NumberFormat('id-ID', { maximumSignificantDigits: 17 })

export function bacaFilterStok(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export function validasiPerubahanStok(
  input: string | number | null,
  keterangan: string,
  options: { maksimum?: number; wajibKeterangan?: boolean },
) {
  const jumlah = input === null || input === '' ? NaN : Number(input)
  const catatan = keterangan.trim()
  if (!Number.isFinite(jumlah) || jumlah <= 0) {
    return { ok: false as const, error: 'Jumlah harus lebih dari 0.' }
  }
  if (options.maksimum !== undefined && jumlah > options.maksimum) {
    return { ok: false as const, error: 'Jumlah tidak boleh melebihi stok tersedia.' }
  }
  if (options.wajibKeterangan && !catatan)
    return { ok: false as const, error: 'Keterangan wajib diisi.' }
  if (catatan.length > 255)
    return { ok: false as const, error: 'Keterangan maksimal 255 karakter.' }
  return { ok: true as const, jumlah, keterangan: catatan }
}

export function dapatKeluarkanStok(batch: { statusMasaSimpan: string; stokTersedia: number }) {
  return batch.statusMasaSimpan === 'KEDALUWARSA' && batch.stokTersedia > 0
}
