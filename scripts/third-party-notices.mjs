/*
 * Writes public/third-party-notices.txt from the licence files of the
 * installed packages. Run it after changing packages or AI models:
 *   node scripts/third-party-notices.mjs
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

const MIT = (copyright) => `MIT License

${copyright}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`

// These packages have no licence file. The copyright lines come from their own code.
const MICROSOFT = MIT('Copyright (c) Microsoft Corporation. All rights reserved.')
const MISSING = {
  'onnxruntime-web': MICROSOFT,
  'onnxruntime-common': MICROSOFT,
  'qrcode-generator': MIT('Copyright (c) 2009 Kazuhiko Arase'),
}

const lock = JSON.parse(readFileSync('package-lock.json', 'utf8')).packages
const groups = new Map()
const unlisted = []

for (const [path, info] of Object.entries(lock)) {
  if (!path.startsWith('node_modules/') || info.dev || info.optional || info.link) continue
  if (!existsSync(path)) continue
  const pkg = JSON.parse(readFileSync(`${path}/package.json`, 'utf8'))
  const files = readdirSync(path).filter((f) => /^(licen[sc]e|notice)/i.test(f))
  const text =
    files.map((f) => readFileSync(`${path}/${f}`, 'utf8').replace(/\r\n/g, '\n').trim()).join('\n\n') ||
    MISSING[pkg.name]
  const label = `${pkg.name} ${pkg.version} (${pkg.license})`
  if (!text) {
    unlisted.push(label)
    continue
  }
  groups.set(text, [...(groups.get(text) ?? []), label])
}

const line = '='.repeat(72)
const sections = [...groups].map(([text, names]) => `${line}\n${names.join('\n')}\n${line}\n\n${text}`)

writeFileSync(
  'public/third-party-notices.txt',
  `THIRD-PARTY NOTICES

Swiss Knife uses the open-source software and AI models below. This file is
made by scripts/third-party-notices.mjs.

AI MODELS

Visitors' browsers download these from Hugging Face. Their pages there say
they use the Apache License 2.0, which is included below.

- ORMBG, by schirrmacher, used by the Background Remover
  https://huggingface.co/schirrmacher/ormbg
  Converted version: https://huggingface.co/onnx-community/ormbg-ONNX
- Whisper small and base, by OpenAI, used by the Transcriber
  https://huggingface.co/openai/whisper-small
  https://huggingface.co/openai/whisper-base
  Converted versions: https://huggingface.co/Xenova/whisper-small
  and https://huggingface.co/onnx-community/whisper-base

This site serves this one itself:

- Real-ESRGAN general x4v3, by Xintao Wang, used by the Photo Upscaler
  https://github.com/xinntao/Real-ESRGAN
  Converted from the official v0.2.5.0 weights (realesr-general-x4v3 and
  realesr-general-wdn-x4v3, mixed half and half) by
  scripts/convert-upscaler-model.py. Its licence:

${readFileSync('workers/models/LICENSE', 'utf8').trim()}

ONNX RUNTIME

The AI engine, ONNX Runtime, also contains other open-source components. Its
npm packages do not include their notices, so they are not listed here.

MEDIABUNNY

The Video Converter uses Mediabunny ${lock['node_modules/mediabunny'].version}, unchanged, under the Mozilla Public
License 2.0, which is included below. Its source code is available here:
- ${lock['node_modules/mediabunny'].resolved}
- https://github.com/Vanilagy/mediabunny

PACKAGES WITHOUT A LICENCE FILE

These packages only state which licence they use:
${unlisted.map((name) => `- ${name}`).join('\n')}

SOFTWARE LICENCES

${sections.join('\n\n')}
`,
)
console.log(`${groups.size} licence texts; only named: ${unlisted.join(', ')}`)
