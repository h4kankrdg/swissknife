import { TOOLS } from '@/lib/tools'
import { ToolView, toolMetadata } from '@/views/tool'

type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return TOOLS.map(({ id }) => ({ id }))
}

export async function generateMetadata({ params }: Props) {
  return toolMetadata('en', (await params).id)
}

export default async function Page({ params }: Props) {
  return <ToolView lang="en" id={(await params).id} />
}
