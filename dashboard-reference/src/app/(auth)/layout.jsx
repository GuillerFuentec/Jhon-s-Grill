import { GuestGuard } from '@/components/auth-guard'
import { AuthLayout } from '@/components/auth-layout'
import Providers from '@/app/provider/provider'

export default function AuthenticationLayout({ children }) {
  return (
    <Providers>
      <AuthLayout>
        <GuestGuard>{children}</GuestGuard>
      </AuthLayout>
    </Providers>
  )
}
