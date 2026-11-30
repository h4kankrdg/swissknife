'use client'

import { Component, type ReactNode } from 'react'
import { useT } from '@/components/i18n'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

function ToolCrashed({ onRetry }: { onRetry: () => void }) {
  const t = useT()
  return (
    <div role="alert" className="rounded-lg border border-border bg-muted/40 p-6">
      <p className="text-[15px] font-medium text-foreground">{t('This tool could not load.')}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {t(
          'The rest of Swiss Knife is still available. Try reloading this page, or pick another tool.',
        )}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex h-10 items-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted"
      >
        {t('Try again')}
      </button>
    </div>
  )
}

/**
 * Isolates a tool crash to its own area. If a tool throws, the rest of
 * Swiss Knife (navigation, footer, other tools) keeps working.
 */
export class ToolErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: unknown) {
    console.error('Swiss Knife: tool crashed', error)
  }

  render() {
    if (this.state.hasError) {
      return <ToolCrashed onRetry={() => this.setState({ hasError: false })} />
    }
    return this.props.children
  }
}
