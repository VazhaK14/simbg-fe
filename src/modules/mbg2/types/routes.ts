export interface FormRouteProps {
  mode: 'tambah' | 'ubah'
  id?: string
}

export type AksiPenerima = 'verifikasi' | 'tolak' | 'nonaktifkan' | 'tinjau-ulang'
