import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TOOLS } from '@/lib/tools'
import { getToolById } from '@/lib/tool-content'
import { ToolShell } from '@/components/tool-shell'
import { ToolRunner } from '@/components/tools/tool-runner'
import { PlannedTool } from '@/components/tools/planned-tool'

export function generateStaticParams() {
  return TOOLS.map((t) => ({ id: t.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const tool = await getToolById(id)
  if (!tool) return { title: 'Tool not found' }
  return { title: tool.name, description: tool.description }
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const tool = await getToolById(id)
  if (!tool) notFound()

  return (
    <ToolShell tool={tool}>
      {tool.status === 'available' ? (
        <ToolRunner toolId={tool.id} />
      ) : (
        <PlannedTool tool={tool} />
      )}
    </ToolShell>
  )
}
