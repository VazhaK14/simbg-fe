import type { RouteLocationNormalizedLoaded } from 'vue-router'

export function getPageKey(route: RouteLocationNormalizedLoaded): string {
  const query = route.meta.remountOnQuery
  const selection = query ? route.query[query] : undefined
  return typeof selection === 'string'
    ? `${route.path}?${encodeURIComponent(selection)}`
    : route.path
}
