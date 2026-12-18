@AGENTS.md

# Modus frontend

Built from the `modus-frontend` skill. Use that skill for any change to a screen here.

- Compose screens from `components/blocks`, `components/charts` and `components/ui` before writing new markup.
- Colours, type sizes, corners and shadows come from `app/globals.css`. Other Tailwind palettes and sizes are switched off there, so they do nothing.
- Screens live in `features/<area>`, routes in `app/<area>/page.tsx`, sample data in `data/`. Add the route to `components/app/nav.ts`.
- Install packages one at a time with `npm install <name>`. Commit `package-lock.json` with `package.json`. Never use `--force` or `--legacy-peer-deps`.
- Run `npm run check` before calling anything finished. It must pass.
