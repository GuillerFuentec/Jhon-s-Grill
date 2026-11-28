import 'server-only'

export function validateOrigin(request) {
  const origin = request.headers.get('origin')
  if (!origin || origin === 'null') return false
  try {
    const allowedOrigin = new URL(process.env.APP_URL || request.url).origin
    return origin === allowedOrigin
  } catch {
    return false
  }
}
