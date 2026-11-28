import { validateOrigin } from '@/app/lib/auth/csrf'
import { authResponse } from '@/app/lib/auth/handlers'
import { getSession } from '@/app/lib/auth/session'
import { getCurrentUser } from '@/app/lib/auth/user'
import { validRestaurantId } from '@/app/lib/stripe/dashboard.mjs'

export async function POST(request, { params }) {
  if (!validateOrigin(request)) return authResponse({ detail: 'Origen no permitido' }, 403)
  const { id } = await params
  if (!validRestaurantId(id)) return authResponse({ detail: 'Restaurante inválido' }, 422)
  try {
    const user = await getCurrentUser()
    if (!user) return authResponse({ detail: 'No autenticado' }, 401)
    if (!process.env.FASTAPI_URL) throw new Error('API not configured')
    // FastAPI checks the current database role and restaurant membership on every call.
    const response = await fetch(`${process.env.FASTAPI_URL.replace(/\/$/, '')}/restaurants/${id}/stripe/onboarding`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await getSession()}` },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    })
    if (!response.ok)
      return authResponse(
        {
          detail:
            response.status === 403
              ? 'No tienes permiso para conectar este restaurante.'
              : 'No se pudo iniciar la configuración de Stripe.',
        },
        [401, 403, 404, 409, 422, 503].includes(response.status) ? response.status : 502
      )
    const data = await response.json()
    const url = new URL(data.url)
    if (
      url.protocol !== 'https:' ||
      url.hostname !== 'connect.stripe.com' ||
      url.username ||
      url.password ||
      url.port
    ) {
      throw new Error('Invalid Stripe onboarding URL')
    }
    return authResponse({ url: url.href })
  } catch {
    return authResponse({ detail: 'No se pudo conectar con el servicio de pagos.' }, 502)
  }
}
