import { authenticate } from '@/app/lib/auth/handlers'

export async function POST(request) {
  return authenticate(request, { register: true })
}
