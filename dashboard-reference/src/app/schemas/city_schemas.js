import { z } from 'zod'

export const createCitySchema = z.object({
    name: z.string().min(2, 'Mínimo 2 caracteres').max(72, 'Máximo 72 caracteres'),
    state: z.string().min(2, 'Mínimo 2 caracteres').max(72, 'Máximo 72 caracteres'),
    country_code: z.string().regex(/^[A-Z]{2}$/, 'Selecciona un país.'),
    max_restaurants: z.number().int().positive(),
    tax_rate_bps: z.number().int().nonnegative().max(1000, 'Máximo 10% caracteres'),
})

export const updateCityTaxSchema = z.object({
    taxRatePercent: z.string().trim()
        .regex(/^\d+(?:[.,]\d{1,2})?$/, 'Ingresa un porcentaje con hasta dos decimales.')
        .transform((percent) => {
            const [whole, decimals = ''] = percent.split(/[.,]/)
            return Number(whole + decimals.padEnd(2, '0'))
        })
        .pipe(z.number().max(10_000, 'La tasa debe estar entre 0 % y 100 %.')),
}).transform(({ taxRatePercent }) => ({ tax_rate_bps: taxRatePercent }))







