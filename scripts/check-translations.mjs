/*
 * Checks that every language has each text that the site passes to t('…'),
 * plus tool, category, unit, style and effect names, with the same {0} placeholders,
 * and that every tool has help text in every language:
 *   node scripts/check-translations.mjs
 * It can't find messages made outside components, such as error messages.
 * Add those to messages/ by hand, with {0} for each value.
 */
import { readFileSync, readdirSync } from 'node:fs'
import { registerHooks } from 'node:module'
import ts from 'typescript'

// Lets Node open the site's TypeScript files.
registerHooks({
  resolve: (name, context, next) =>
    next(name.startsWith('./') && !/\.\w+$/.test(name) ? `${name}.ts` : name, context),
})
const load = (file) => import(new URL(`../${file}`, import.meta.url).href)

const keys = new Map()
for (const folder of ['app', 'components', 'views', 'lib']) {
  for (const entry of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.tsx?$/.test(entry.name)) continue
    const file = `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/')
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest)
    const visit = (node) => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
        const name = node.expression.text
        // t(text, …values) and pageMetadata(lang, path, title, description)
        const texts = name === 't' ? node.arguments.slice(0, 1) : name === 'pageMetadata' ? node.arguments.slice(2) : []
        for (const text of texts) if (ts.isStringLiteralLike(text)) keys.set(text.text, file)
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
}

const { TOOLS, CATEGORIES } = await load('lib/tools.ts')
for (const { name, description } of [...TOOLS, ...CATEGORIES]) {
  keys.set(name, 'lib/tools.ts').set(description, 'lib/tools.ts')
}
const { UNIT_GROUPS } = await load('lib/units.ts')
for (const { label, units } of UNIT_GROUPS) {
  for (const text of [label, ...units.map((unit) => unit.label)]) keys.set(text, 'lib/units.ts')
}
const { FANCY_STYLES } = await load('lib/fancy-text.ts')
for (const { name } of FANCY_STYLES) keys.set(name, 'lib/fancy-text.ts')
const { WEB_EFFECTS } = await load('lib/web-toolkit.ts')
for (const { name, group, label } of WEB_EFFECTS) {
  for (const text of [name, group, label]) if (text) keys.set(text, 'lib/web-toolkit.ts')
}

const placeholders = (text) => (text.match(/\{\d\}/g) ?? []).sort().join()
let problems = 0
for (const lang of ['tr', 'es']) {
  const { default: messages } = await load(`messages/${lang}.ts`)
  for (const [key, file] of keys) {
    if (Object.hasOwn(messages, key)) continue
    problems++
    console.log(`${lang}: missing ${JSON.stringify(key)} (${file})`)
  }
  for (const [key, text] of Object.entries(messages)) {
    if (placeholders(key) === placeholders(text)) continue
    problems++
    console.log(`${lang}: different placeholders in ${JSON.stringify(key)}`)
  }
}

// Every tool needs its own help text in every language, with the same parts.
const { default: english } = await load('content/help/en.ts')
for (const lang of ['en', 'tr', 'es']) {
  const { default: help } = await load(`content/help/${lang}.ts`)
  for (const { id } of TOOLS) {
    const same =
      help[id]?.title &&
      help[id].steps.length === english[id]?.steps.length &&
      help[id].faq.length === english[id]?.faq.length
    if (same) continue
    problems++
    console.log(`${lang}: help for ${id} is missing or has different parts`)
  }
}
console.log(problems ? `${problems} problems` : `All ${keys.size} texts are translated.`)
process.exitCode = problems ? 1 : 0
