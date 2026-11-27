import type { Metadata } from 'next'
import { ToolsDirectory } from '@/components/tools-directory'

export const metadata: Metadata = {
  title: 'Tools',
  description: 'Free tools designed to make everyday tasks simpler.',
}

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Tools
      </h1>
      <p className="mt-1.5 text-[15px] text-muted-foreground">
        Free tools designed to make everyday tasks simpler.
      </p>
      <div className="mt-6">
        <ToolsDirectory />
      </div>
    </div>
  )
}
