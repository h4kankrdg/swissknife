# Swiss Knife

Swiss Knife is a free, open-source, local-first collection of useful tools. The goal is simple: make complicated things simple. No accounts, no ads, no paywalls.

## Tools

| Tool | What it does | Category |
|---|---|---|
| JSON Formatter | Format, validate or compact JSON; warns when numbers or duplicate keys would change | Developer |
| UUID Generator | Generate up to 100 random v4 UUIDs | Generators |
| SHA-256 Hash Generator | Hash text with SHA-256 | Security |
| Text Case Converter | Sentence, title, upper, lower, camel, kebab and snake case | Text |
| Image Compressor | Shrink JPEG, PNG or WebP images to JPEG or WebP, with quality and size options | Images |
| PDF Merger | Combine PDFs in any order into one file | Documents |
| QR Generator | Turn text or links into a QR code, downloadable as SVG or PNG | Generators |
| PDF Splitter | Save chosen pages of a PDF, in any order, as a new PDF | Documents |
| Images to PDF | Turn JPEG, PNG and WebP images into one PDF | Documents |
| Audio Cutter | Cut audio, or save the sound from a video, as a WAV file (files up to 15 minutes) | Audio |
| Screen Recorder | Record a screen, window or tab, with an optional microphone (computers only) | Video |
| Video Converter | Convert videos to MP4, fit them under a size limit, trim them, or save just the sound (files up to 2 GB) | Video |
| CSV / JSON Converter | Convert in both directions, with comma, semicolon or tab separators | Data |
| Word Counter | Count words, characters, sentences and paragraphs, and estimate reading time | Text |
| Password Generator | Create random passwords with the browser's secure random generator | Security |
| Fancy Text Generator | Show text in 104 copyable Unicode styles, including Turkish letters | Text |
| Background Remover | Cut out the subject of a photo with AI, as a PNG with a transparent or colored background | Images |
| AI Photo Upscaler | Make photos 2 or 4 times larger and sharper with AI, as PNG or JPEG, keeping transparency (results up to 16.8 megapixels) | Images |
| Audio & Video Transcriber | Turn speech in files up to 30 minutes long into text, SRT or VTT with AI, in 57 languages | Audio |
| Metadata Inspector & Remover | Show and remove hidden data in JPEG, PNG, WebP and PDF files, such as location, camera and author | Files |
| Web Toolkit | Customize loading animations, progress bars, placeholders, buttons, switches and text effects, and copy their HTML and CSS | Developer |
| File Sharing | Upload a file of up to 100 MB, encrypted in the browser, and share it by link for 7 days, or send up to 2 GB straight to another browser | Files |
| Unit Converter | Convert length, weight, temperature, volume, area, speed, time and data size | Calculators |

A tool with `status: 'planned'` in `lib/tools.ts` gets a page saying it is not built yet and is kept off the homepage's tool lists.

## Privacy

Tools run in the browser, and their input and files aren't uploaded, except in File Sharing. It encrypts uploaded files in the browser before storing them in Vercel Blob for 7 days, or sends them straight to another browser. For direct sending, our server only passes on encrypted connection details, and Cloudflare's STUN service sees both IP addresses (see "File Sharing"). The Background Remover and Transcriber download their models from Hugging Face when first used; the Photo Upscaler's model is served by this site (see "AI tools"). The live site counts page views with Vercel Web Analytics, but not what people enter or their files. Vercel's script would send everything after `?` and `#` in page addresses, including file transfer keys, so `lib/analytics.ts` always removes those parts. Nothing is sent from Direct File Transfer or admin pages. **Add any other page with private details in its address to `PRIVATE_PAGES` there.** Keep `beforeSend` in `components/site-analytics.tsx`, and check what the script sends after updating the package. Previews and other people's copies don't load it. The only readable tool or form input sent to our server is a message submitted through the feedback form, which is emailed to the project inbox through [Resend](https://resend.com) and not stored.

## Languages

The site is in English (the main language), Turkish and Spanish. Visitors choose with the menu at the top right. English pages have no prefix (`/tools`), and the others do (`/tr/tools`, `/es/tools`). The choice is saved only in the visitor's browser (`localStorage`). Addresses without a prefix then open in that language, and addresses with one always open in their own language. The admin panel is only in English.

- **Text:** English text stays in the code and is also the key for its translations in `messages/tr.ts` and `messages/es.ts`. Client components use `const t = useT()`, and server components use `getTranslate(lang)`. Write `t('Merged {0} files.', count)` for values, and `rich(t('See the {0}.'), <Link …>)` for links. Keep sentences whole, because word order differs between languages. Use separate texts for one and many (`1 page`, `{0} pages`).
- **Messages made outside components**, such as errors, stay in English and are translated when shown: `t(error)`. If a message already contains its values, it is matched to a key such as `This file is {0}. The limit is {1}.` Keys need at least 10 characters besides their placeholders, so short ones don't match unrelated text.
- **Missing translations** are shown in English. Tool names and descriptions changed in the admin panel are shown exactly as written in every language. Extra details in JSON errors come from the browser, so they may be in English.
- **Search** uses the translated text, the words in `messages/search-words.ts` and the English search words. It ignores accents.
- **Pages:** the content is in `views/`. `app/(en)` has the English addresses, and `app/[lang]` has the others. Import `Link` from `@/components/i18n` and write English addresses, so links stay in the visitor's language. English pages load no translations, and other pages load only their own.

After changing text, run `node scripts/check-translations.mjs`. It finds missing translations for text passed straight to `t('…')`, and for tool, category, unit and style names. It can't find messages made outside components, so add those by hand.

To add a language, add it to `lib/i18n.ts`, then add its `messages/` file, search words and provider (like `components/lang-tr.tsx`). Include it in `components/translations.tsx`, `lib/messages.ts` and `scripts/check-translations.mjs`.

## Search engines

- **Sitemap:** `app/sitemap.ts` lists every public page in every language, without hidden tools or empty categories. `app/robots.ts` links to it.
- **Page details:** `lib/page-metadata.ts` gives each page a title, description, main address, links to its other languages and a preview for shared links. `SITE_URL` in `lib/site.ts` must be the live address, so update it if the domain changes.
- **Help text:** `content/help/` has a search title, steps and answers for each tool in each language. It is part of the page, so it adds no code to load. Keep it true: check the tool's real limits, and update all three languages. If an admin renames a tool, the new name replaces its search title.

## AI tools

The Background Remover and Transcriber run in web workers (`workers/`) with [Transformers.js](https://github.com/huggingface/transformers.js) and ONNX Runtime Web. The Photo Upscaler uses ONNX Runtime Web directly (see "Photo Upscaler").

- **Models:** ORMBG (84 MB with a graphics card, 42 MB without), Whisper small (204 or 240 MB) and Whisper base (93 or 76 MB). Their Hugging Face pages say they use Apache-2.0. The browser downloads them from Hugging Face, pinned to exact revisions, and normally caches them. The download starts when a visitor chooses a file. With data saver on or on mobile data, if the browser shares that, it waits for the button (`canLoadEarly()` in `lib/ai-client.ts`).
- **Engine:** its code and WebAssembly (26 MB, or about 6 MB compressed) are served by this site, not a CDN. This means no other site's code can run here, where the admin panel also lives.
- **Graphics card or processor:** the tools use WebGPU when the browser supports 16-bit numbers on it (`shader-f16`), and the processor otherwise. If the graphics card fails, the tool switches to the processor. With a graphics card, Whisper still runs its decoder on the processor, which was faster in tests of Whisper small.
- **Errors:** after an engine error, ONNX Runtime can repeat the same error for every later run, so the page always starts a new worker.
- **Languages:** Transformers.js cannot detect the spoken language and assumes English, so visitors must choose one.
- **Long recordings:** `lib/transcriber.ts` goes through a recording in order, 30 seconds at a time. If the last sentence is cut off, the next part starts again from the beginning of that sentence. Overlapping parts repeated text in tests. If the model gets stuck repeating a phrase, it tries again from just before the repeats. If that can't help, it keeps at most three copies of the phrase.
- **Install size:** Transformers.js depends on `onnxruntime-node` (288 MB), which only works on servers. `package.json` replaces it with the empty package in `vendor/onnxruntime-node-stub`. Keep its version the same as the one Transformers.js asks for.
- **One engine:** `package.json` also lists `onnxruntime-web` for the Photo Upscaler. Keep it at exactly the version Transformers.js asks for, so there is only one copy of the engine.

When you change packages or models, update the sizes in `lib/background-remover.ts`, `lib/transcriber-models.ts` and `lib/photo-upscaler.ts`, and run `node scripts/third-party-notices.mjs` to update `public/third-party-notices.txt`. ONNX Runtime's npm packages don't include notices for the components inside its engine, so those still need to be added.

## Photo Upscaler

It runs [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) general x4v3 (BSD-3-Clause) with ONNX Runtime Web in `workers/photo-upscaler.ts`. `lib/photo-upscaler.ts` holds the tiling and size rules.

- **Model:** `workers/models/` holds it in two forms: 16-bit numbers for graphics cards (2.3 MB, SHA-256 `a1ec7962995c36b6013bf72a0848898d4a1a864e4087963a2eab18db179d0ebd`) and 32-bit for processors (4.6 MB, SHA-256 `513752b3aaae904812a9d5293977c982957024d9a60d1daaa1bdb06e21c7aff8`). This site serves them, so the tool contacts no other site, and the build gives them names that change with their content. `scripts/convert-upscaler-model.py` makes both files, byte for byte, from the authors' official v0.2.5.0 weights; it checks their SHA-256 and needs numpy and onnx, not PyTorch.
- **Denoise strength:** like the authors' own tool by default, the model is a half-and-half mix of `realesr-general-x4v3` and its "weak denoise" version. The main model alone made faces look painted and changed eyes and teeth more in tests; the mix keeps more of the original's grain.
- **Tiles:** photos go through the model in 320-pixel squares that overlap by 24 pixels, and only each square's middle is kept. The model sees 34 pixels around each pixel; with 24, tiled results differed from a whole-photo run by at most 2 of 255 steps in tests. All squares are the same size so a graphics card can reuse its work.
- **2x** is the model's 4x result with each 2 × 2 block averaged, so it takes as long as 4x.
- **Size limits:** results can be at most 4096 × 4096 pixels (16.8 megapixels, the largest canvas phones' browsers allow) and 16384 pixels on a side. So photos can be up to about 4 megapixels for 2x and 1 megapixel for 4x.
- **Transparency:** the model only sees colors. See-through pixels are given their neighbours' colors first, so the subject's edges don't darken, and the see-through parts are then enlarged smoothly by the browser.
- **Speed:** without a graphics card it is slow. The site is not cross-origin isolated, so the engine uses one processor thread: about 105 seconds per megapixel of model input on a cloud server and 140 on a laptop, plus the overlap (about 40% on average). The page estimates the time from the laptop's speed (`processorMinutes()`).
- **Saving:** results are saved in a worker (`lib/save-image.ts`). In a test browser, saving a 2000 × 1500 PNG on the page took 6.8 seconds while the progress bar was animated, and about 0.1 seconds in a worker.
- **Quality:** 2x usually looks natural: in a test, the eye on a face about 200 pixels wide looked right. At 4x, the eye on a face about 110 pixels wide changed clearly, so the page recommends 2x. On very small faces and small text it invents or breaks details and can look worse than normal resizing, and thin, saturated colored lines can come out darker. The page warns about this.

## Video Converter

It uses [Mediabunny](https://github.com/Vanilagy/mediabunny) and the browser's own video encoders in a web worker, so what it can open and save depends on the browser. `lib/video-converter.ts` chooses bitrates and picture sizes.

- **Formats:** streaming playlists (HLS) are left out on purpose, because they can make the browser load other web addresses.
- **Trimming** always re-encodes. Copying could keep moments outside the chosen part, which someone may have cut for privacy.
- **Tags** such as the filming location are not copied.
- **Size limit:** the converter checks the size as it goes. If the result is going to be too big, it starts again at a lower quality. Constant bitrate came much closer to the target than variable in tests.
- **MP4 index:** it goes at the end (`fastStart: false`). The size is then known throughout. Keeping space for it at the start (`'reserve'`) wasted too much of a small size limit.
- **Memory:** results are kept in memory, so they are limited to 500 MB.

## Metadata Inspector & Remover

`lib/metadata.ts` handles images and `lib/pdf-metadata.ts` handles PDFs.

- **Images** are never saved again: their picture data is copied exactly. Only parts needed to show the picture are kept, so unknown data is removed too. Anything after the image's end is also removed, such as a motion photo's video.
- **Kept:** color information and the rotation setting, which becomes the only EXIF entry. Without it, photos could turn sideways.
- **PDFs** lose their document details, XMP, editing data, document ID, hidden data in ordinary JPEG photos, and unused parts, which can hold older versions. Visible content, comments, forms and attachments stay. Signatures become invalid, and the page warns about this.
- **Check:** the clean file is inspected again, and it isn't offered if anything is left.
- **Not supported:** HEIC photos, Office files, and hidden data inside PDF attachments or other kinds of pictures in PDFs.

## Web Toolkit

The effects are in `lib/web-toolkit.ts`, in plain HTML and CSS without JavaScript.

- **Same code:** each preview uses the same HTML and effect CSS that people copy. It's in a shadow root, so the site's styles don't change how it looks.
- **Options:** each effect's CSS must start with its main class, which gets `--color`, `--size` and, when needed, `--speed` and `--text` (black or white, whichever is easier to read on the color). Class and animation names start with `wt-`, so effects can be used together.
- **Reduced motion:** copied code turns animations off for people who prefer less motion, so every effect must still be visible without animation. Previews start paused for them too, and anyone can pause or play them.
- **Adding an effect:** add it to the list, and translate its name and label in `messages/`.

## File Sharing

The File Sharing tool (`/tools/file-transfer`) can upload files or send them directly.

### Uploaded files

`lib/shared-files.ts` runs in the browser, and `app/api/files`, `app/api/files/upload` and `lib/stored-files.ts` run on the server. It needs the `shared_files` tables from `db/schema.sql`, and a Vercel Blob store connected to the project (`BLOB_READ_WRITE_TOKEN`).

- **Encryption:** the browser encrypts each 1 MB piece with AES-GCM before uploading (`lib/shared-file-format.ts`). The key is after the `#` in the link, which browsers don't send to websites. Each piece is tied to its file, its position and whether it's the last one, so pieces can't be changed, reordered or cut off. The name is encrypted too.
- **Uploading:** the server first reserves space. Then it lets the browser upload to Vercel Blob directly, to one exact address and size only, and checks the size after the upload. Blob deletes each file after 7 days (`ttlDays`), and the site stops offering it an hour earlier.
- **Limits**, at the top of `lib/stored-files.ts`: 100 MB per file, 900 MB stored in total, 30 uploads a day, and 8 GB of downloads in 30 days. Vercel Blob's free plan includes 1 GB of storage, 10 GB of downloads and 2,000 advanced operations a month. Going over blocks Blob for 30 days. Each upload uses 2 advanced operations: the upload and the automatic deletion. The download count assumes each download is complete.
- **Reports:** after 3 reports, a file is blocked until an admin deletes or unblocks it at `/admin/files`. Nobody can open the files there either.
- **Blocked-file email:** when a report blocks a file, `blockedEmail()` sends each address in `ADMIN_EMAILS` one email with its ID, size, upload time, reasons and a link to `/admin/files`. A failed email doesn't undo the report.
- **Optional virus scan:** after downloading a file of up to 4 MB, people can tick a box and send it to VirusTotal (`lib/virustotal.ts`, `app/api/scan`). It only goes through our server because VirusTotal doesn't accept uploads from browsers, and Vercel's servers accept only about 4.5 MB per request. The server first asks about the file's SHA-256, so known files aren't uploaded again. VirusTotal keeps uploaded files and can share them, and the page says so. The free API allows 4 requests a minute and 500 a day for the whole site, and must not be used in commercial products or services. Set `VIRUSTOTAL_API_KEY` in Vercel to turn it on; without it, the scan isn't shown.
- **Not protected:** anyone with a file's Blob address can download the encrypted data without it being counted, but they can't open it without the key.

### Direct sending

Two browsers connect with WebRTC. `lib/file-transfer.ts` runs in the browser, and `app/api/transfer` and `lib/transfer-links.ts` run on the server. It needs the admin panel's database and its `transfer_` tables from `db/schema.sql`.

- **Link:** the link's ID and key come after the `#`, which browsers don't send to websites. The key encrypts the connection details (AES-GCM), and each message is tied to its link, request and purpose. The details include the certificates that protect the connection, so the server can't read them or put itself between the browsers. A separate secret, stored only as a hash, lets the sender answer requests and close the link.
- **Connecting:** browsers check the database for messages. The sender's checks are timed by a worker, because browsers slow down timers in hidden pages. Cloudflare's free STUN service finds each browser's public address. There is no relay (TURN), because it costs money, so some networks can't connect.
- **Sending:** data is sent in pieces of up to 64 KB. The sender pauses when more than 16 MB hasn't been saved yet, so a slow disk doesn't fill the memory. A file is only complete when its exact size has arrived.
- **Saving:** browsers with `showSaveFilePicker` save straight to disk. Others use memory, with a 500 MB limit. File names are cleaned first.
- **Limits:** direct links close after 60 minutes, and up to 5 people can be connected to one at the same time. The whole site can make 50 links in about 24 hours, to save Vercel requests. Transfers also pause after about 300 hours of database time in 31 days, because open links keep Neon awake and the admin panel needs its monthly free hours too. The numbers are at the top of `lib/transfer-links.ts`. Check both plans' limits before raising them.

## Feedback form setup

The form on `/feedback` sends email through Resend's API (`lib/feedback-actions.ts`). Set these environment variables (in Vercel: Project → Settings → Environment Variables):

| Variable | Required | Default |
|---|---|---|
| `RESEND_API_KEY` | Yes | — (without it, the form asks visitors to email the project address instead) |
| `FEEDBACK_TO_EMAIL` | No | `theswissknifeproject@gmail.com` |
| `FEEDBACK_FROM_EMAIL` | No | `Swiss Knife <onboarding@resend.dev>` (also used for admin sign-in emails) |

Resend's shared `onboarding@resend.dev` sender only delivers to the email address of the Resend account owner. To send to any other address, verify a domain in Resend and set `FEEDBACK_FROM_EMAIL` to an address on it. A hidden honeypot field, a minimum fill time and a per-IP rate limit (5 messages per 10 minutes, per server instance) filter out most spam.

## Donations

Set `DONATION_URL` in `lib/site.ts` to the project's Buy Me a Coffee page. This shows a "Buy us a coffee" button on the About page and a link in the footer, and updates the text on the About and Privacy pages. While it is `null`, the About page asks for a GitHub star instead, and the Privacy page says donations are not open yet. Payments happen on Buy Me a Coffee, and none of its code is loaded on this site.

## Admin panel

`/admin` lets admins do the following without touching code:

- **Edit a tool's text:** its name, description and search words.
- **Hide or show tools** (`/admin/display`): a hidden tool disappears from the homepage, search, lists, categories and category counts, and its page returns 404. A category whose tools are all hidden is not listed. Nothing is deleted, and at least one tool must stay visible. A page someone already has open keeps working until they reload it.
- **Choose the Popular tools** (`/admin/display`): which tools come first on the homepage, and in what order. The other tools appear below them under More tools. A hidden Popular tool returns to its place when shown again. Once an admin has saved a Popular list, new tools are not added to it automatically, but they still appear under More tools.

Changes appear on the site within seconds (the pages are regenerated; no redeploy), every change is kept in a history, and any earlier version, or the original text and settings from `lib/tools.ts`, can be restored. New tool *functionality* is still added in code (see "Adding a tool").

### Setup

1. **Database:** in Vercel, open the project → Storage → Create Database → Neon, and connect it to this project. This sets `DATABASE_URL`.
2. **Tables:** run [`db/schema.sql`](db/schema.sql) once in the Neon SQL editor. It is safe to run again.
3. **Environment variables** (Vercel → Settings → Environment Variables), then redeploy:

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | Set by step 1. Without it the site uses the built-in text and the admin panel is unavailable. |
| `ADMIN_EMAILS` | Yes | Comma-separated admin addresses, e.g. `you@example.com`. Removing an address signs it out everywhere. |
| `RESEND_API_KEY` | Yes | Sends the sign-in emails (see "Feedback form setup"). |
| `SITE_URL` | No | Origin used in sign-in links. Defaults to the Vercel production domain. |

4. Go to `/admin/login`, enter your admin email, and use the link that arrives.

### How sign-in is secured

- Sign-in is by one-time email link: valid once, for 15 minutes. Opening the link shows a "Sign in" button rather than signing in directly, so email scanners that pre-open links cannot use it up.
- Links and sessions are random 256-bit values; the database stores only their SHA-256 hashes. Sessions last 7 days in an `HttpOnly`, `Secure`, `SameSite=Lax` `__Host-` cookie, and signing out deletes them server-side.
- The login form gives the same answer, after the same work, whether or not an address is an admin, and is rate-limited to 5 requests per IP and 3 per address every 15 minutes (using the client IP Vercel provides).
- Sign-in links always use `SITE_URL`/the production domain, never the request's `Host` header.
- Every admin page and server action checks the session first; Next.js rejects server actions posted from other sites. Admin pages are `noindex`, cannot be framed, are not cached, and send no referrer.
- If the database is unreachable while pages are being built, each read is tried three times, then the built-in text and settings are used instead of failing. **Hidden tools are visible on pages built that way** until the next successful admin save or redeploy. To take a tool down for certain, remove its entry from `TOOLS` in `lib/tools.ts` and deploy. The visibility page never uses this fallback, so saving from it cannot unhide tools by accident.

## Run locally

Requires Node.js 20.9 or newer. The project uses npm; `package-lock.json` is the lockfile.

```sh
npm ci
npm run dev
```

To create and serve a production build:

```sh
npm run build
npm start
```

## Project structure

Built with Next.js (App Router), React, TypeScript and Tailwind CSS.

| Path | Contents |
|---|---|
| `app/` | Page addresses: `(en)` for English, `[lang]` for the other languages, and `admin` |
| `views/` | What each page shows, in every language |
| `content/help/` | Search titles, steps and answers for each tool |
| `messages/` | Turkish and Spanish text, and search words (see "Languages") |
| `components/` | Shared UI: header, footer, tool cards, search, privacy notices |
| `components/tools/` | One component per tool, plus `tool-runner.tsx`, which loads them |
| `lib/tools.ts` | The tool and category registry: names, descriptions, search aliases, status |
| `workers/` | Web workers for the AI tools and Video Converter, `engine.ts`, which sets up the AI engine for Transformers.js, and `models/`, the Photo Upscaler's model |
| `vendor/` | An empty stand-in for a large server-only package (see "AI tools") |
| `scripts/check-translations.mjs` | Finds missing translations |
| `scripts/third-party-notices.mjs` | Creates the third-party licence notices |
| `scripts/convert-upscaler-model.py` | Makes the Photo Upscaler's model files from the official weights |
| `lib/save-image.ts` | Saves large pictures in a worker |
| `lib/search.ts` | Tool search used on the homepage and Tools page |
| `lib/site.ts` | Site-wide constants such as the GitHub and donation links |
| `lib/tool-content.ts` | The tools to show, with admin changes from the database applied. Public pages use `getTools()`, which leaves out hidden tools |
| `lib/display-settings.ts` | Rules for hidden and Popular tools |
| `lib/admin-auth.ts` | Admin sign-in links and sessions |
| `app/admin/` | The admin panel |
| `db/schema.sql` | Database tables |

### Adding a tool

1. Add an entry to `TOOLS` in `lib/tools.ts` with `status: 'available'`, a category, and search aliases.
2. Create the tool component in `components/tools/`. It should validate its input and show a clear message when the input is invalid.
3. If the tool downloads an AI model, set `usesAiModel: true` so its page says where the model comes from.
4. Register the component in `REGISTRY` in `components/tools/tool-runner.tsx`, using the same `id`.
5. Show text with `t('…')`. Add its translations, any error messages and the tool's name and description to `messages/`, plus its search words. Add its help text to all three files in `content/help/`. Then run `node scripts/check-translations.mjs`.

The tool page at `/tools/<id>`, search, the Tools page and category pages pick up the new tool automatically, and it appears in the admin panel for later text changes. A category with no tools is hidden from navigation until a tool is added to it.

## Contributing

The source code is at https://github.com/h4kankrdg/swissknife. Bug reports, tool ideas and offers to help are also welcome at theswissknifeproject@gmail.com. The website's Build for Swiss Knife page describes how new tools are reviewed.

## License

The code made for Swiss Knife uses the [MIT License](LICENSE). Software and AI models made by others keep their own licenses: see [the third-party notices](public/third-party-notices.txt). The Photo Upscaler's model files use the BSD 3-Clause license in [`workers/models/LICENSE`](workers/models/LICENSE).

**Web Toolkit code:** people can use, change and share the HTML and CSS that the Web Toolkit gives them for free, without credit, including in commercial projects. It comes as is, with no guarantees. This extra permission covers only that HTML and CSS.
