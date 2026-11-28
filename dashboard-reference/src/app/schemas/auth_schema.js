import { z } from 'zod'

const email = z.string().trim().email('Introduce un correo válido').max(254, 'Máximo 254 caracteres')

export const signUpSchema = z.object({
  email,
  password: z.string().min(6, 'Mínimo 6 caracteres').max(72, 'Máximo 72 caracteres'),
  full_name: z.string().trim().min(3, 'Mínimo 3 caracteres').max(100, 'Máximo 100 caracteres'),
})

export const logInSchema = z.object({
  email,
  password: z.string().min(1, 'Introduce tu contraseña'),
  remember: z.boolean().default(false),
})
