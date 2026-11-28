import { validateOrigin } from '@/app/lib/auth/csrf'
import { authResponse } from '@/app/lib/auth/handlers'
import { deleteSession } from '@/app/lib/auth/session'

export async function POST(request) {
  if (!validateOrigin(request)) return authResponse({ detail: 'Origen no permitido' }, 403)
  await deleteSession()
  return authResponse({ success: true })
}
