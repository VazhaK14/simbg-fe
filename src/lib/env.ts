import { z } from 'zod'

type EnvSource = Readonly<Record<string, unknown>>

const apiUrl = z.url({ protocol: /^https?$/ })

function nonBlank(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() || undefined : value
}

export function readApiBaseUrl(
  key: string,
  source: EnvSource = import.meta.env,
): string | undefined {
  const value = nonBlank(source[key])
  if (value === undefined) return undefined

  if (typeof value === 'string' && /^\/(?!\/)/.test(value)) {
    if (/[?#]/.test(value)) throw new Error(`${key} tidak boleh memuat query atau hash.`)
    return value.replace(/\/+$/, '')
  }

  const result = apiUrl.safeParse(value)
  if (!result.success) throw new Error(`${key} harus berupa URL HTTP(S) yang valid.`)

  const url = new URL(result.data)
  if (url.search || url.hash) throw new Error(`${key} tidak boleh memuat query atau hash.`)
  return url.href.replace(/\/+$/, '')
}

export function parseEnv(source: EnvSource) {
  const basePath = z
    .string()
    .regex(/^\/(?!\/)[^?#]*$/)
    .safeParse(nonBlank(source.BASE_URL) ?? '/')
  if (!basePath.success) throw new Error('BASE_URL harus berupa path yang diawali dengan "/".')

  return Object.freeze({
    appBasePath: `${basePath.data.replace(/\/+$/, '')}/`,
    MBG1_BASE_URL: readApiBaseUrl('VITE_MBG1_API_URL', source) ?? 'http://localhost:8081',
    MBG2_BASE_URL: readApiBaseUrl('VITE_MBG2_API_URL', source) ?? 'http://localhost:8082',
    MBG3_BASE_URL: readApiBaseUrl('VITE_MBG3_API_URL', source) ?? 'http://localhost:8083',
    MBG4_BASE_URL: readApiBaseUrl('VITE_MBG4_API_URL', source) ?? 'http://localhost:8084/api',
    MBG5_BASE_URL: readApiBaseUrl('VITE_MBG5_API_URL', source) ?? 'http://localhost:8085',
    PROFILE_BASE_URL: readApiBaseUrl('VITE_PROFILE_API_URL', source) ?? 'http://localhost:8080/api',
  })
}

export const env = parseEnv(import.meta.env)
