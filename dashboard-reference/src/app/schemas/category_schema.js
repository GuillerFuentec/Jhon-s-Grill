import { z } from 'zod'

export const createCategorySchema = z.object({
    name: z.string().min(2, 'Mínimo 2 caracteres').max(64, 'Máximo 64 caracteres'),
})