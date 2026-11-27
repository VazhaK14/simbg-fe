import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    pageTitle?: string
    roles?: readonly string[]
    remountOnQuery?: string
    preserveFiltersOnAccountSwitch?: boolean
  }
}
