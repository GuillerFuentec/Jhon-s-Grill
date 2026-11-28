import 'server-only'

import { logInSchema, signUpSchema } from '@/app/schemas/auth_schema'
import { NextResponse } from 'next/server'
import { loginUser, publicUser, signUpUser } from './auth_service'
import { validateOrigin } from './csrf'
import { createSession } from './session'

export function authResponse(data, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
}

export async function authenticate(request, { register = false } = {}) {
  if (!validateOrigin(request)) return authResponse({ detail: 'Origen no permitido' }, 403)
  let body
  try {
    body = await request.json()
  } catch {
    return authResponse({ detail: 'El cuerpo de la solicitud debe ser JSON válido' }, 400)
  }

  const parsed = (register ? signUpSchema : logInSchema).safeParse(body)
  if (!parsed.success)
    return authResponse(
      {
        detail: parsed.error.issues.map((issue) => ({ loc: ['body', ...issue.path], msg: issue.message })),
      },
      422
    )

  const { email, password, remember = false } = parsed.data
  try {
    if (register) {
      const result = await signUpUser(parsed.data)
      if (!result.ok) return authResponse(result.data, result.status)
    }
  } catch {
    return authResponse({ detail: 'No se pudo conectar con el servicio de autenticación' }, 502)
  }

  try {
    const result = await loginUser({ email, password })
    if (!register && !result.ok) return authResponse(result.data, result.status)
    if (!result.ok || typeof result.data.access_token !== 'string' || !result.data.access_token) {
      throw new Error('Respuesta de autenticación inválida')
    }
    const user = publicUser(result.data.user)
    await createSession(result.data.access_token, { remember })
    return authResponse({ authenticated: true, user }, register ? 201 : 200)
  } catch {
    // The account already exists if registration succeeded. Do not ask the user to register twice.
    if (register)
      return authResponse(
        {
          authenticated: false,
          detail: 'Tu cuenta se creó. Inicia sesión para continuar.',
        },
        201
      )
    return authResponse({ detail: 'No se pudo conectar con el servicio de autenticación' }, 502)
  }
}
