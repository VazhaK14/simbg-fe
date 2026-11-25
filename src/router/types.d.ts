import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    pageTitle?: string
    remountOnQuery?: string
    /** Halaman hanya dapat dibuka setelah login. */
    requiresAuth?: boolean
    /** Role yang diizinkan; jika diisi, halaman otomatis memerlukan login. */
    roles?: readonly string[]
    /** Halaman hanya untuk pengguna yang belum login. */
    guestOnly?: boolean
  }
}
