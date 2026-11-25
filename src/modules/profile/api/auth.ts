import { requestProfile } from './client'
import { loginSchema } from './schema'

export const masuk = (username: string, password: string) =>
  requestProfile({
    path: '/auth/login',
    schema: loginSchema,
    method: 'POST',
    body: { username, password },
  })
