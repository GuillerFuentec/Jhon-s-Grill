import { cookies } from 'next/headers'
import 'server-only'

const COOKIE_NAME = 'session'

export async function createSession(token, { remember = false } = {}) {
  const cookieStore = await cookies()
  let maxAge = 60 * 15
  try {
    // FastAPI validates the token; its expiry only determines cookie persistence here.
    const { exp } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString())
    if (Number.isFinite(exp)) maxAge = Math.max(0, Math.floor(exp - Date.now() / 1000))
  } catch {
    // Fall back to the existing 15 minute lifetime for opaque tokens.
  }
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    ...(remember ? { maxAge } : {}),
  })
}

export async function getSession() {
  return (await cookies()).get(COOKIE_NAME)?.value ?? null
}

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
}
