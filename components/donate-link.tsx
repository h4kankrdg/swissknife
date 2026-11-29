import { DONATION_URL } from '@/lib/site'

/**
 * Opens the project's Buy Me a Coffee page, where the payment happens.
 * Shows nothing until DONATION_URL is set in lib/site.ts.
 */
export function DonateLink({ className }: { className?: string }) {
  if (!DONATION_URL) return null
  return (
    <a href={DONATION_URL} target="_blank" rel="noopener noreferrer" className={className}>
      Buy us a coffee
      <span className="sr-only"> (opens Buy Me a Coffee in a new tab)</span>
    </a>
  )
}
