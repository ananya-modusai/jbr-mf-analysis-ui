# Modus app

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Needs Node 22 or later.

Use `npm ci`, which installs exactly what is in `package-lock.json`. On npm 12, creating a lockfile from nothing fails for Tailwind 4 (`EALLOWREMOTE`), so do not delete this one.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the app while you work on it |
| `npm run check` | Dependencies, design rules, types, lint and a production build |

One install warning is expected: `eslint@9` is marked unsupported. The Next.js lint rules do not support ESLint 10 yet.
