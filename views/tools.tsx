import { getTranslate, localizeTool } from '@/lib/messages'
import type { Lang } from '@/lib/i18n'
import { ToolsDirectory } from '@/components/tools-directory'
import { getTools } from '@/lib/tool-content'

export async function ToolsView({ lang }: { lang: Lang }) {
  const t = getTranslate(lang)
  const tools = (await getTools()).map((tool) => localizeTool(tool, lang))
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        {t('Tools')}
      </h1>
      <p className="mt-1.5 text-[15px] text-muted-foreground">
        {t('Free tools designed to make everyday tasks simpler.')}
      </p>
      <div className="mt-6">
        <ToolsDirectory tools={tools} />
      </div>
    </div>
  )
}
