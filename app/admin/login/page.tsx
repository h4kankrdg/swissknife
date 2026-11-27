import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAdminEmail } from '@/lib/admin-auth'
import { LoginForm } from '@/components/admin/login-form'

export const metadata: Metadata = { title: 'Sign in' }
export const dynamic = 'force-dynamic'

export default async function AdminLoginPage() {
  if (await getAdminEmail()) redirect('/admin')
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Admin sign-in</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        Enter your admin email and we will send you a one-time sign-in link.
      </p>
      <div className="mt-6">
        <LoginForm />
      </div>
    </>
  )
}
