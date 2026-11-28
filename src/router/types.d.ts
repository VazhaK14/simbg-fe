import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    pageTitle?: string
    /** Role yang diizinkan; jika diisi, halaman otomatis memerlukan login. */
    roles?: readonly string[]
    /** Halaman hanya dapat dibuka setelah login. */
    requiresAuth?: boolean
    remountOnQuery?: string
    preserveFiltersOnAccountSwitch?: boolean
  }
}
