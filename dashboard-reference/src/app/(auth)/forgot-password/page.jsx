import { Logo } from '@/app/logo'
import { Button } from '@/components/button'
import { Heading } from '@/components/heading'
import { Text } from '@/components/text'

export const metadata = { title: 'Recuperar contraseña' }

export default function ForgotPasswordPage() {
  return (
    <section className="grid w-full max-w-sm gap-6">
      <Logo className="h-6 text-zinc-950 dark:text-white forced-colors:text-[CanvasText]" />
      <Heading>Recuperar contraseña</Heading>
      <Text>La recuperación de contraseña aún no está disponible.</Text>
      <Button href="/login" className="w-full">Volver a iniciar sesión</Button>
    </section>
  )
}
