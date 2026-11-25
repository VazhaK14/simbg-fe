import { requestProfile } from './client'
import { z } from 'zod'
import { loginSchema, penggunaSaatIniSchema } from './schema'

export const masuk = (username: string, password: string) =>
  requestProfile({
    path: '/auth/login',
    schema: loginSchema,
    method: 'POST',
    body: { username, password },
  })

export const ambilProfilSaatIni = (signal?: AbortSignal) =>
  requestProfile({ path: '/auth/me', schema: penggunaSaatIniSchema, signal })

export const ubahProfil = (nama: string) =>
  requestProfile({
    path: '/auth/profil',
    schema: penggunaSaatIniSchema,
    method: 'PUT',
    body: { nama },
  })

export const ubahPassword = (passwordLama: string, passwordBaru: string) =>
  requestProfile({
    path: '/auth/password',
    schema: z.unknown(),
    method: 'PUT',
    body: { passwordLama, passwordBaru },
  })
