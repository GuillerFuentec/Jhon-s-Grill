import { authResponse } from '@/app/lib/auth/handlers'
import { deleteSession, getSession } from '@/app/lib/auth/session'
import { getCurrentUser } from '@/app/lib/auth/user'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) {
      if (await getSession()) await deleteSession()
      return authResponse({ detail: 'No autenticado' }, 401)
    }
    return authResponse(user)
  } catch {
    return authResponse({ detail: 'No se pudo verificar la sesión' }, 502)
  }
}
