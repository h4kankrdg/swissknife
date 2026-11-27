import Link from 'next/link'
import type { Tool } from '@/lib/tools'

export function PlannedTool({ tool }: { tool: Tool }) {
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <p className="text-[15px] font-medium text-foreground">
        This tool is planned for Swiss Knife.
      </p>
      {tool.plannedNote && (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {tool.plannedNote}
        </p>
      )}
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        We are not faking an experience here — the real logic is not built yet.
        You can help build it, or ask us to prioritize it.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href="/feedback?type=tool-request"
          className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Request this tool
        </Link>
        <Link
          href="/build"
          className="inline-flex h-10 items-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted"
        >
          Help build this tool
        </Link>
      </div>
    </div>
  )
}
