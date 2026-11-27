# Swiss Knife

Swiss Knife is a free, open-source, local-first collection of useful tools.

## Run locally

```sh
pnpm install
pnpm dev
```

The original generated lockfile was intentionally removed after dependency cleanup. Run `pnpm install` once to create a fresh lockfile from this cleaned dependency list.

## Privacy

The application does not include Vercel Analytics or any other analytics SDK. The feedback page saves drafts locally and opens the visitor's own mail application only when they choose to send feedback.
