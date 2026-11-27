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

A tool with `status: 'planned'` in `lib/tools.ts` gets a page saying it is not built yet and is kept out of the homepage's Popular tools.

## Privacy

All tools run entirely in the browser; their input and files are never uploaded. The site includes no analytics SDK. The only thing sent to a server is a message submitted through the feedback form, which is emailed to the project inbox through [Resend](https://resend.com) and not stored.

## Feedback form setup

The form on `/feedback` sends email through Resend's API (`app/feedback/actions.ts`). Set these environment variables (in Vercel: Project → Settings → Environment Variables):

| Variable | Required | Default |
|---|---|---|
| `RESEND_API_KEY` | Yes | — (without it, the form asks visitors to email the project address instead) |
| `FEEDBACK_TO_EMAIL` | No | `theswissknifeproject@gmail.com` |
| `FEEDBACK_FROM_EMAIL` | No | `Swiss Knife Feedback <onboarding@resend.dev>` |

Resend's shared `onboarding@resend.dev` sender only delivers to the email address of the Resend account owner. To send to any other address, verify a domain in Resend and set `FEEDBACK_FROM_EMAIL` to an address on it. A hidden honeypot field, a minimum fill time and a per-IP rate limit (5 messages per 10 minutes, per server instance) filter out most spam.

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
| `app/` | Pages and routes: home, tools, categories, about, build, docs, feedback, license, privacy |
| `components/` | Shared UI: header, footer, tool cards, search, privacy notices |
| `components/tools/` | One component per tool, plus `tool-runner.tsx`, which loads them |
| `lib/tools.ts` | The tool and category registry: names, descriptions, search aliases, status |
| `lib/search.ts` | Tool search used on the homepage and Tools page |
| `lib/site.ts` | Site-wide constants such as the GitHub repository URL |

### Adding a tool

1. Add an entry to `TOOLS` in `lib/tools.ts` with `status: 'available'`, a category, and search aliases.
2. Create the tool component in `components/tools/`. It should validate its input and show a clear message when the input is invalid.
3. Register the component in `REGISTRY` in `components/tools/tool-runner.tsx`, using the same `id`.

The tool page at `/tools/<id>`, search, the Tools page and category pages pick up the new tool automatically. A category with no tools is hidden from navigation until a tool is added to it.

## Contributing

The source code is at https://github.com/h4kankrdg/swissknife. Bug reports, tool ideas and offers to help are also welcome at theswissknifeproject@gmail.com. The website's Build for Swiss Knife page describes how new tools are reviewed.

## License

No license has been chosen yet. MIT has been discussed, but until the final license text is published, do not assume this code is released under a specific open-source license.
