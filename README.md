# Swiss Knife

Swiss Knife is a free, open-source, local-first collection of useful tools. The goal is simple: make complicated things simple. No accounts, no ads, no paywalls.

## Tools

| Tool | Category | Status |
|---|---|---|
| JSON Formatter: format, validate, or compact JSON | Developer | Available |
| UUID Generator: generate secure random UUIDs (v4) | Generators | Available |
| SHA-256 Hash Generator: hash text with SHA-256 | Security | Available |
| Text Case Converter: sentence, title, upper, lower, camel, kebab and snake case | Text | Available |
| Image Compressor | Images | Planned |
| PDF Merger | Documents | Planned |
| QR Generator | Generators | Planned |

Planned tools have a page that says they are not built yet. They are listed on the Tools page but kept out of the homepage's Popular tools.

## Privacy

All available tools run entirely in the browser; their input is never uploaded. The site includes no analytics SDK. The feedback page only shows the project email address, so nothing is sent unless the visitor writes and sends an email from their own mail application.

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
