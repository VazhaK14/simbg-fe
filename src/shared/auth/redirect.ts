export function loginDestination(value: unknown) {
  if (typeof value !== 'string') return '/'
  try {
    const path = decodeURIComponent(value.split(/[?#]/u, 1)[0] ?? '')
    if (!/^\/(?!\/)/u.test(path) || /[\\\s]/u.test(path) || /^\/login\/?$/iu.test(path)) return '/'
    return value
  } catch {
    return '/'
  }
}
