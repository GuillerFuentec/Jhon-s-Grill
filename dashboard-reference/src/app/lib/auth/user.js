import 'server-only'

import { redirect } from 'next/navigation'
import { cache } from 'react'
import { fetchCurrentUser, publicUser } from './auth_service'
import { getSession } from './session'

export const getCurrentUser = cache(async () => {
  const token = await getSession()
  if (!token) return null
  const result = await fetchCurrentUser(token)
  if (result.status === 401 || result.status === 403) return null
  if (!result.ok) throw new Error('No se pudo verificar la sesión')
  return publicUser(result.data)
})

export async function requireUser() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  return user
}

export async function requireAdmin() {
  const user = await requireUser()
  if (user.role !== 'admin') redirect('/')
  return user
}
