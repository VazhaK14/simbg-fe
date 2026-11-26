import type {
  Jenjang,
  JenisInsiden,
  StatusInsiden,
  TingkatKeparahan,
  JenisKelamin,
  KondisiKhusus,
  StatusMitra,
  StatusPenerima,
  StatusRombel,
} from '@/modules/mbg2/types/api'

export const labelJenjang: Record<Jenjang, string> = {
  SD: 'SD',
  SMP: 'SMP',
  SMA_SMK: 'SMA/SMK',
}

export const labelStatusMitra: Record<StatusMitra, string> = {
  AKTIF: 'Aktif',
  NONAKTIF: 'Nonaktif',
}

export const labelStatusRombel: Record<StatusRombel, string> = {
  AKTIF: 'Aktif',
  DITUTUP: 'Ditutup',
}

export const labelStatusPenerima: Record<StatusPenerima, string> = {
  DIAJUKAN: 'Diajukan',
  TERVERIFIKASI: 'Terverifikasi',
  AKTIF: 'Aktif',
  NONAKTIF: 'Nonaktif',
  DITOLAK: 'Ditolak',
}

export const labelJenisKelamin: Record<JenisKelamin, string> = {
  L: 'Laki-laki',
  P: 'Perempuan',
}

export const labelKondisiKhusus: Record<KondisiKhusus, string> = {
  TIDAK_ADA: 'Tidak Ada',
  ALERGI_MAKANAN: 'Alergi Makanan',
  DIET_KHUSUS: 'Diet Khusus',
  DISABILITAS: 'Disabilitas',
  LAINNYA: 'Lainnya',
}

export const labelJenisInsiden: Record<JenisInsiden, string> = {
  KERACUNAN: 'Keracunan',
  ALERGI: 'Alergi',
  KONTAMINASI: 'Kontaminasi',
  BENDA_ASING: 'Benda Asing',
  LAINNYA: 'Lainnya',
}

export const labelTingkatKeparahan: Record<TingkatKeparahan, string> = {
  RINGAN: 'Ringan',
  SEDANG: 'Sedang',
  BERAT: 'Berat',
}

export const labelStatusInsiden: Record<StatusInsiden, string> = {
  DILAPORKAN: 'Dilaporkan',
  DITINJAU: 'Ditinjau',
  SELESAI: 'Selesai',
}

export const kelasKeparahan: Record<TingkatKeparahan, string> = {
  RINGAN: 'lencana--abu',
  SEDANG: 'lencana--garis',
  BERAT: 'lencana--aksen',
}

export const kelasStatusInsiden: Record<StatusInsiden, string> = {
  DILAPORKAN: 'lencana--garis',
  DITINJAU: 'lencana--abu',
  SELESAI: 'lencana--penuh',
}

export function opsi<T extends string>(label: Record<T, string>): { nilai: T; label: string }[] {
  return (Object.keys(label) as T[]).map((nilai) => ({ nilai, label: label[nilai] }))
}

export function escapeHtml(teks: string): string {
  return teks
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
