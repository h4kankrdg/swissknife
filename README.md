# Swiss Knife

Swiss Knife is a free, open-source, local-first collection of useful tools.

## Run locally

Requires Node.js 20.9 or newer. The project uses npm; `package-lock.json` is the lockfile.

```sh
npm ci
npm run dev
```

To create a production build:

```sh
npm run build
npm start
```

## Privacy

The application does not include Vercel Analytics or any other analytics SDK. The feedback page only shows the project email address; nothing is sent unless the visitor writes and sends an email from their own mail application.
