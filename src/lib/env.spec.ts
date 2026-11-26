import { describe, expect, it } from 'vitest'
import { parseEnv, readApiBaseUrl } from './env'

describe('readApiBaseUrl', () => {
  it('menerima URL absolut dan membuang garis miring di akhir', () => {
    expect(readApiBaseUrl('VITE_X', { VITE_X: 'http://localhost:8082/api/' })).toBe(
      'http://localhost:8082/api',
    )
  })

  it('menerima path satu domain yang diawali garis miring', () => {
    expect(readApiBaseUrl('VITE_X', { VITE_X: '/proxy/mbg2/api/' })).toBe('/proxy/mbg2/api')
  })

  it('menolak path dengan query atau hash', () => {
    expect(() => readApiBaseUrl('VITE_X', { VITE_X: '/proxy/mbg2?a' })).toThrow('query atau hash')
    expect(() => readApiBaseUrl('VITE_X', { VITE_X: '/proxy/mbg2#a' })).toThrow('query atau hash')
  })

  it('menolak nilai yang bukan URL HTTP(S) maupun path', () => {
    expect(() => readApiBaseUrl('VITE_X', { VITE_X: 'ftp://host' })).toThrow('URL HTTP(S)')
    expect(() => readApiBaseUrl('VITE_X', { VITE_X: '//host/path' })).toThrow('URL HTTP(S)')
  })

  it('mengembalikan undefined jika kosong', () => {
    expect(readApiBaseUrl('VITE_X', { VITE_X: '  ' })).toBeUndefined()
  })
})

describe('parseEnv', () => {
  it('memakai path proxy untuk semua layanan', () => {
    const hasil = parseEnv({
      VITE_MBG1_API_URL: '/proxy/mbg1/api',
      VITE_MBG5_API_URL: '/proxy/mbg5',
      VITE_PROFILE_API_URL: '/proxy/profile/api',
    })
    expect(hasil.MBG1_BASE_URL).toBe('/proxy/mbg1/api')
    expect(hasil.MBG5_BASE_URL).toBe('/proxy/mbg5')
    expect(hasil.PROFILE_BASE_URL).toBe('/proxy/profile/api')
    expect(hasil.MBG2_BASE_URL).toBe('http://localhost:8082')
  })
})
