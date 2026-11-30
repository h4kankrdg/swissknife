import { notFound } from 'next/navigation'
import type { Lang } from '@/lib/i18n'
import { getTranslate, localizeTool } from '@/lib/messages'
import { alternates } from '@/lib/page-metadata'
import { getToolById } from '@/lib/tool-content'
import { ToolShell } from '@/components/tool-shell'
import { ToolRunner } from '@/components/tools/tool-runner'
import { PlannedTool } from '@/components/tools/planned-tool'

export async function toolMetadata(lang: Lang, id: string) {
  const found = await getToolById(id)
  if (!found) return { title: getTranslate(lang)('Tool not found') }
  const { name, description } = localizeTool(found, lang)
  return { title: name, description, alternates: alternates(`/tools/${id}`) }
}

export async function ToolView({ lang, id }: { lang: Lang; id: string }) {
  const found = await getToolById(id)
  if (!found) notFound()
  const tool = localizeTool(found, lang)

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
