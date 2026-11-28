import { AuthForm } from '@/components/auth-form'

export const metadata = { title: 'Sign in' }

export default async function Login({ searchParams }) {
  const { registered } = await searchParams
  return <AuthForm mode="login" registered={registered === '1'} />
}
