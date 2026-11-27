import { z } from 'zod'

export const responseEnvelopeSchema = z.object({
  status: z.number().int(),
  message: z.string(),
  timestamp: z.string(),
  data: z.unknown(),
})
