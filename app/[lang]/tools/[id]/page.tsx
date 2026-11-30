import type { OtherLang } from '@/lib/i18n'
import { TOOLS } from '@/lib/tools'
import { ToolView, toolMetadata } from '@/views/tool'

type Props = { params: Promise<{ lang: OtherLang; id: string }> }

export function generateStaticParams() {
  return TOOLS.map(({ id }) => ({ id }))
}

export async function generateMetadata({ params }: Props) {
  const { lang, id } = await params
  return toolMetadata(lang, id)
}

export default async function Page({ params }: Props) {
  const { lang, id } = await params
  return <ToolView lang={lang} id={id} />
}
