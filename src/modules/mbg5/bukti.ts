export const formatBukti = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png'
export const batasBukti = 5 * 1024 * 1024

export function validasiBukti(file: File) {
  if (file.size === 0) return 'File bukti pengeluaran tidak boleh kosong.'
  if (file.size > batasBukti) return 'Ukuran file bukti pengeluaran maksimal 5 MB.'
  if (!file.name.trim() || file.name.length > 255) {
    return 'Nama file bukti pengeluaran wajib diisi dan maksimal 255 karakter.'
  }
  const formatDidukung = ['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)
  if (!formatDidukung && !/\.(pdf|jpe?g|png)$/i.test(file.name)) {
    return 'Bukti pengeluaran harus berupa PDF, JPG, atau PNG.'
  }
  return ''
}
