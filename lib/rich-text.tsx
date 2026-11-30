import { Fragment, type ReactNode } from 'react'

/**
 * Put elements such as links into translated text, in the order each
 * language needs: rich(t('See the {0}.'), <Link …>…</Link>).
 */
export function rich(text: string, ...nodes: ReactNode[]): ReactNode {
  return text.split(/(\{\d\})/).map((part, i) => {
    const n = /^\{(\d)\}$/.exec(part)?.[1]
    return <Fragment key={i}>{n === undefined ? part : nodes[Number(n)]}</Fragment>
  })
}
