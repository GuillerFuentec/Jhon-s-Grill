import 'server-only'

async function authRequest(path, { body, token }) {
  if (!process.env.FASTAPI_URL) throw new Error('FASTAPI_URL no está configurada')
  const response = await fetch(`${process.env.FASTAPI_URL.replace(/\/$/, '')}/auth/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  })
  const data = await response.json()
  return { ok: response.ok, status: response.status, data }
}

export const loginUser = (credentials) => authRequest('login', { body: credentials })
export const signUpUser = (credentials) => authRequest('register', { body: credentials })
export const fetchCurrentUser = (token) => authRequest('me', { token })

export function publicUser(user) {
  if (!user || typeof user.email !== 'string' || !user.id) throw new Error('Respuesta de usuario inválida')
  return { id: user.id, email: user.email, full_name: user.full_name ?? null, role: user.role }
}
