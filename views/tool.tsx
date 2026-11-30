import { notFound } from 'next/navigation'
import type { Lang } from '@/lib/i18n'
import { getTranslate, localizeTool } from '@/lib/messages'
import { fullMetadata } from '@/lib/page-metadata'
import { getToolById } from '@/lib/tool-content'
import { getTool } from '@/lib/tools'
import { getHelp } from '@/lib/tool-help'
import { ToolHelp } from '@/components/tool-help'
import { ToolShell } from '@/components/tool-shell'
import { ToolRunner } from '@/components/tools/tool-runner'
import { PlannedTool } from '@/components/tools/planned-tool'

export async function toolMetadata(lang: Lang, id: string) {
  const found = await getToolById(id)
  if (!found) return { title: getTranslate(lang)('Tool not found') }
  const { name, description } = localizeTool(found, lang)
  // A name that an admin has chosen is used instead of the search title.
  const renamed = found.name !== getTool(id)?.name
  const title = (!renamed && getHelp(lang, id)?.title) || name
  return fullMetadata(lang, `/tools/${id}`, title, description)
}

export async function ToolView({ lang, id }: { lang: Lang; id: string }) {
  const found = await getToolById(id)
  if (!found) notFound()
  const tool = localizeTool(found, lang)
  const help = getHelp(lang, id)

  return (
    <ToolShell tool={tool}>
      {tool.status === 'available' ? (
        <ToolRunner toolId={tool.id} />
      ) : (
        <PlannedTool tool={tool} />
      )}
      {help && tool.status === 'available' && <ToolHelp help={help} lang={lang} />}
    </ToolShell>
  )
}
