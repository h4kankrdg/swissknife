import Link from 'next/link'
import { Logo } from '@/components/logo'
import { DonateLink } from '@/components/donate-link'
import { DONATION_URL, GITHUB_URL } from '@/lib/site'

const CONTACT_EMAIL = 'theswissknifeproject@gmail.com'

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-4">
        <div className="sm:col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Developed by the community of The Swiss Knife Project.
          </p>
        </div>

        <nav aria-label="Community">
          <h2 className="text-sm font-semibold text-foreground">Community</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/build" className="text-muted-foreground hover:text-primary hover:underline">
                Build for Swiss Knife
              </Link>
            </li>
            <li>
              <Link href="/feedback" className="text-muted-foreground hover:text-primary hover:underline">
                Email us
              </Link>
            </li>
            <li>
              <Link href="/docs" className="text-muted-foreground hover:text-primary hover:underline">
                Documentation
              </Link>
            </li>
            {DONATION_URL && (
              <li>
                <DonateLink className="text-muted-foreground hover:text-primary hover:underline" />
              </li>
            )}
          </ul>
        </nav>

        <nav aria-label="Project">
          <h2 className="text-sm font-semibold text-foreground">Project</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/privacy" className="text-muted-foreground hover:text-primary hover:underline">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/license" className="text-muted-foreground hover:text-primary hover:underline">
                License
              </Link>
            </li>
            <li>
              <a href={GITHUB_URL} className="text-muted-foreground hover:text-primary hover:underline">
                GitHub
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-foreground">Contact</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="break-all text-muted-foreground hover:text-primary hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto max-w-5xl px-4 py-4">
          <p className="text-xs text-muted-foreground">
            Swiss Knife — free, open source, local-first. Make complicated things
            simple.
          </p>
        </div>
      </div>
    </footer>
  )
}
