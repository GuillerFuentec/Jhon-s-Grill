import { z } from 'zod'

export const createRestaurantSchema = z.object({
        name: z.string().min(2, 'Mínimo 2 caracteres').max(72, 'Máximo 72 caracteres'),
        owner_user_id: z.number().int().nonnegative().max(1000, 'Máximo 10% caracteres').optional(),
        contact_email: z.string().min(2, 'Mínimo 2 caracteres').max(72, 'Máximo 72 caracteres'),
        phone: z.string().min(7, 'Mínimo 7 caracteres').max(32, 'Máximo 32 caracteres'),
        address: z.string().min(2, 'Mínimo 2 caracteres').max(72, 'Máximo 72 caracteres'),
        website: z.preprocess(
                (value) => typeof value === 'string' ? value.trim() || undefined : value,
                z.httpUrl().optional(),
        ),
})

export const updateRestaurantSchema = createRestaurantSchema.partial()

export const updateRestaurantStatusSchema = z.object({
        status: z.enum(
                ["active", "suspended", "pending", "inactive"],
                { error: "Estado de restaurante no válido" }
        ),
})


export const deleteRestaurantsSchema = z.strictObject({
  restaurant_ids: z.array(z.int().positive()).min(1),
})

