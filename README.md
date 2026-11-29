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
| CSV / JSON Converter | Convert in both directions, with comma, semicolon or tab separators | Data |
| Word Counter | Count words, characters, sentences and paragraphs, and estimate reading time | Text |
| Password Generator | Create random passwords with the browser's secure random generator | Security |
| Fancy Text Generator | Show text in 104 copyable Unicode styles, including Turkish letters | Text |
| Unit Converter | Convert length, weight, temperature, volume, area, speed, time and data size | Calculators |

A tool with `status: 'planned'` in `lib/tools.ts` gets a page saying it is not built yet and is kept out of the homepage's Popular tools.

## Privacy

All tools run entirely in the browser; their input and files are never uploaded. The site includes no analytics SDK. The only thing sent to a server is a message submitted through the feedback form, which is emailed to the project inbox through [Resend](https://resend.com) and not stored.

## Feedback form setup

The form on `/feedback` sends email through Resend's API (`app/feedback/actions.ts`). Set these environment variables (in Vercel: Project → Settings → Environment Variables):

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
- **Choose the Popular tools** (`/admin/display`): which tools appear on the homepage, and in what order. A hidden Popular tool returns to its place when shown again. Once an admin has saved a Popular list, new tools are not added to it automatically.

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
| `app/` | Pages and routes: home, tools, categories, about, build, docs, feedback, license, privacy |
| `components/` | Shared UI: header, footer, tool cards, search, privacy notices |
| `components/tools/` | One component per tool, plus `tool-runner.tsx`, which loads them |
| `lib/tools.ts` | The tool and category registry: names, descriptions, search aliases, status |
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
3. Register the component in `REGISTRY` in `components/tools/tool-runner.tsx`, using the same `id`.

The tool page at `/tools/<id>`, search, the Tools page and category pages pick up the new tool automatically, and it appears in the admin panel for later text changes. A category with no tools is hidden from navigation until a tool is added to it.

## Contributing

The source code is at https://github.com/h4kankrdg/swissknife. Bug reports, tool ideas and offers to help are also welcome at theswissknifeproject@gmail.com. The website's Build for Swiss Knife page describes how new tools are reviewed.

## License

No license has been chosen yet. MIT has been discussed, but until the final license text is published, do not assume this code is released under a specific open-source license.
