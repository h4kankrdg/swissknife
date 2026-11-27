import type { Metadata } from 'next'
import Link from 'next/link'
import { VerifyForm } from '@/components/admin/verify-form'

export const metadata: Metadata = { title: 'Confirm sign-in' }
export const dynamic = 'force-dynamic'

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const { token } = await searchParams
  const value = typeof token === 'string' ? token : ''
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Confirm sign-in</h1>
      {value ? (
        <>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
            Click the button to finish signing in. The link works once.
          </p>
          <div className="mt-6">
            <VerifyForm token={value} />
          </div>
        </>
      ) : (
        <p className="mt-2 text-[15px] text-muted-foreground">
          This sign-in link is incomplete.{' '}
          <Link href="/admin/login" className="font-medium text-primary hover:underline">
            Get a new link
          </Link>
          .
        </p>
      )}
    </>
  )
}
