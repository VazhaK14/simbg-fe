import type { z } from 'zod'
import type { daftarSchema, itemSchema } from './api/schema'

export type Mbg4Item = z.infer<typeof itemSchema>
export type Mbg4List = z.infer<typeof daftarSchema>
