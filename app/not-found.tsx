import Link from "next/link"
import { btnPrimary, btnSecondary } from "@/lib/ui"

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Error 404</p>
      <h1 className="mt-4 text-balance font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        This tool ran off the bench
      </h1>
      <p className="mt-4 max-w-md text-pretty leading-relaxed text-muted-foreground">
        The page you are looking for does not exist, was moved, or is still on our roadmap. Try the directory or search
        instead.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/tools" className={btnPrimary}>
          Browse all tools
        </Link>
        <Link href="/" className={btnSecondary}>
          Back home
        </Link>
      </div>
    </main>
  )
}
