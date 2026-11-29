export type Raw = Record<string, unknown>

/* ------------------------------ Util dasar ------------------------------ */

/** Ambil nilai pertama yang tidak null/undefined/'' dari daftar kunci (mendukung 'a.b.c'). */
function ambil(raw: Raw, ...kunci: string[]): unknown {
  for (const k of kunci) {
    let nilai: unknown = raw

    for (const bagian of k.split('.')) {
      if (nilai == null || typeof nilai !== 'object') {
        nilai = undefined
      } else {
        nilai = (nilai as Record<string, unknown>)[bagian]
      }
    }

    if (nilai !== undefined && nilai !== null && nilai !== '') {
      return nilai
    }
  }

  return undefined
}

function keAngka(v: unknown): number | null {
  if (v == null || v === '') return null
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? n : null
}

function keTeks(v: unknown, cadangan = '-'): string {
  if (v == null || v === '') return cadangan
  return String(v)
}

/* ------------------------------ Format ------------------------------ */

const formatAngka = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

/** Angka berformat Indonesia, '-' bila kosong / bukan angka. */
export function angka(v: unknown): string {
  const n = keAngka(v)
  return n == null ? '-' : formatAngka.format(n)
}

/** Tanggal + jam berformat Indonesia, '-' bila kosong / tidak valid. */
export function tanggalWaktu(v: unknown): string {
  if (v == null || v === '') return '-'
  const d = new Date(String(v))
  if (Number.isNaN(d.getTime())) return String(v)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

function tanggalSaja(v: unknown): string {
  if (v == null || v === '') return ''
  const d = new Date(String(v))
  if (Number.isNaN(d.getTime())) return String(v)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(d)
}

/** Label kondisi stok bahan. */
export function labelKondisi(kondisi: unknown): string {
  const k = String(kondisi ?? '').toUpperCase()
  const peta: Record<string, string> = {
    AMAN: 'Aman',
    KURANG: 'Kurang',
    HABIS: 'Habis',
    MENIPIS: 'Menipis',
    KEDALUWARSA: 'Kedaluwarsa',
  }
  if (!k) return '-'
  return peta[k] ?? k.charAt(0) + k.slice(1).toLowerCase()
}

/* ------------------------------ Ringkasan ------------------------------ */

export interface Ringkas {
  id: string
  namaMenu: string
  kelompok: string
  resep: string
  resepKode: string
  sekolah: string
  tanggal: string
  targetPenerima: number | null
  biayaPerPorsi: number | null
  totalBiaya: number | null
  dibuat: string | null
  diperbarui: string | null
}


export function bacaRingkas(raw: Raw): Ringkas {
  const targetPenerima = keAngka(
    ambil(raw, 'targetPenerima', 'target_penerima')
  )

  const biayaPerPorsi = keAngka(
    ambil(raw, 'biayaPerPorsi', 'biaya_per_porsi')
  )

  const totalBiaya =
    keAngka(ambil(raw, 'totalBiayaHari', 'totalBiaya', 'total_biaya')) ??
    (biayaPerPorsi != null && targetPenerima != null
      ? biayaPerPorsi * targetPenerima
      : null)

  // Ambil nama sekolah terlebih dahulu
  const namaSekolah = ambil(
    raw,
    'namaSekolah',
    'sekolahNama',
    'sekolah.nama',
    'sekolahTujuan.nama'
  )

  // Jika nama tidak tersedia, gunakan ID sekolah
  const sekolahId = ambil(
    raw,
    'sekolahId',
    'sekolah_id',
    'sekolah.id',
    'sekolahTujuan.id'
  )

  const sekolah =
    namaSekolah != null &&
    String(namaSekolah).trim() !== '' &&
    String(namaSekolah).trim() !== '-'
      ? String(namaSekolah)
      : keTeks(sekolahId, 'Belum ditentukan')

  return {
    id: keTeks(ambil(raw, 'id'), ''),
    namaMenu: keTeks(
      ambil(raw, 'resepNamaMenu', 'namaMenu', 'namaResep', 'resep.nama', 'resep.namaResep'),
      'Menu Siklus'
    ),
    kelompok: keTeks(
      ambil(raw, 'kelompokSasaranNama', 'namaKelompok', 'kelompokSasaran.nama', 'kelompok.nama', 'kelompok')
    ),
    resep: keTeks(
      ambil(raw, 'resepNamaMenu', 'namaResep', 'resep.nama', 'resep.namaResep', 'namaMenu')
    ),
    resepKode: keTeks(
      ambil(raw, 'resepId', 'resep.id', 'kodeResep'),
      ''
    ),
    sekolah,
    tanggal: keTeks(ambil(raw, 'tanggal'), ''),
    targetPenerima,
    biayaPerPorsi,
    totalBiaya,
    dibuat: keTeksNullable(
      ambil(raw, 'createdAt', 'dibuatPada', 'dibuat', 'created_at')
    ),
    diperbarui: keTeksNullable(
      ambil(raw, 'updatedAt', 'diperbaruiPada', 'diperbarui', 'updated_at')
    ),
  }
}


function keTeksNullable(v: unknown): string | null {
  if (v == null || v === '') return null
  return String(v)
}

/** Nama resep, ditambah kode/ID resep bila ada: "Nasi Ayam (RSP0001)". */
export function resepLengkap(r: Ringkas): string {
  if (r.resep === '-' ) return '-'
  return r.resepKode && r.resepKode !== r.resep ? `${r.resep} (${r.resepKode})` : r.resep
}

/**
 * Subjudul di bawah judul halaman.
 * `ringkasan = true` dipakai halaman Ajukan/Review (judulnya statis, jadi nama menu ikut ditulis).
 */
export function subjudulMenu(r: Ringkas, termasukNama = false): string {
  const bagian: string[] = []
  if (termasukNama && r.namaMenu && r.namaMenu !== 'Menu Siklus') bagian.push(r.namaMenu)
  if (r.kelompok && r.kelompok !== '-') bagian.push(r.kelompok)
  const tgl = tanggalSaja(r.tanggal)
  if (tgl) bagian.push(tgl)
  if (r.id) bagian.push(r.id)
  return bagian.length ? bagian.join(' · ') : '-'
}

/* ------------------------------ Gizi ------------------------------ */

export interface Gizi {
  kalori: number | null
  protein: number | null
  lemak: number | null
  karbohidrat: number | null
}

export function bacaGizi(raw: Raw): Gizi {
  // BE mengirim gizi sebagai field datar: kaloriPerPorsi, proteinPerPorsi, dst.
  // Objek bersarang (gizi / giziPerPorsi) tetap didukung sebagai cadangan.
  const bersarang = ambil(raw, 'gizi', 'giziPerPorsi', 'kandunganGizi', 'nutrisi') as Raw | undefined
  const sumber: Raw = bersarang ?? raw
  return {
    kalori: keAngka(ambil(raw, 'kaloriPerPorsi') ?? ambil(sumber, 'kalori', 'energi', 'kkal')),
    protein: keAngka(ambil(raw, 'proteinPerPorsi') ?? ambil(sumber, 'protein')),
    lemak: keAngka(ambil(raw, 'lemakPerPorsi') ?? ambil(sumber, 'lemak')),
    karbohidrat: keAngka(ambil(raw, 'karbohidratPerPorsi') ?? ambil(sumber, 'karbohidrat', 'karbo')),
  }
}

/* ------------------------------ Bahan ------------------------------ */

export interface BahanBaris {
  key: string
  nama: string
  jumlah: number | null
  satuan: string
  /** null = BE tidak mengirim data stok (role tertentu), kolom stok disembunyikan. */
  stokLayak: number | null
  kondisiStok: string | null
}

export function bacaBahan(raw: Raw): BahanBaris[] {
  const daftar = ambil(raw, 'listOfBahan', 'bahan', 'bahanBaku', 'daftarBahan', 'bahanResep', 'resep.bahan')
  if (!Array.isArray(daftar)) return []

  return daftar.map((b: Raw, i: number) => ({
    key: keTeks(ambil(b, 'id', 'bahanId', 'bahanBakuId', 'kode'), `bahan-${i}`),
    nama: keTeks(ambil(b, 'bahanNama', 'namaBahan', 'nama', 'bahan.nama', 'bahanBaku.nama')),
    jumlah: keAngka(ambil(b, 'jumlah', 'kebutuhan', 'takaran', 'kuantitas')),
    satuan: keTeks(ambil(b, 'satuan', 'bahan.satuan', 'bahanBaku.satuan')),
    stokLayak: keAngka(ambil(b, 'stokLayak', 'stokTersedia', 'stok')),
    kondisiStok: (ambil(b, 'kondisiStok', 'kondisi') as string | undefined) ?? null,
  }))
}