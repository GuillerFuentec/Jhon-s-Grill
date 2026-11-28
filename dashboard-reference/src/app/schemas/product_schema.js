import { z } from 'zod'
import { createCategorySchema } from '@/app/schemas/category_schema'

const productVariantSchema = z.object({
    id: z.number().int().positive().optional(),
    name: z.string().trim().min(1, 'Escribe el nombre de la presentación.').max(65, 'Máximo 65 caracteres.'),
    price_cents: z.number('Ingresa un precio con hasta dos decimales.').int().nonnegative().max(2147483647, 'El precio máximo es 21,474,836.47 USD.'),
    is_available: z.boolean(),
    sort_order: z.number().int().nonnegative().max(2147483647),
})

export const createProductSchema = z.object({
    category_id: z.number().int().positive('Categoría inválida'),
    name: z.string().min(2, 'Mínimo 2 caracteres').max(72, 'Máximo 72 caracteres'),
    is_available: z.boolean(),
    variants: z.array(productVariantSchema).min(1, 'Agrega al menos una presentación.'),
})

export const createProductFormSchema = createProductSchema
    .omit({ category_id: true })
    .extend({
        category: z
            .unknown()
            .refine((category) => category !== null && category !== undefined, {
                error: 'Selecciona una categoría o crea una nueva.',
            })
            .pipe(z.union([
                z.object({ id: createProductSchema.shape.category_id }),
                createCategorySchema.extend({ id: z.null() }),
            ])),
    })

export const updateProductFormSchema = createProductFormSchema.extend({
    name: z.string(),
})
