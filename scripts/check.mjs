#!/usr/bin/env node
/**
 * Checks a project against the Modus frontend rules: dependencies first, then design.
 * No dependencies of its own. Usage: node scripts/check.mjs [project folder]
 * Errors fail the check. Warnings are worth a look: each can be right in a specific case.
 * To accept one on purpose, put `modus-allow: <rule>` and the reason in a comment on that line or the line above.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const root = resolve(process.argv[2] ?? ".");
const found = [];
const add = (level, rule, where, message) => found.push({ level, rule, where, message });
const read = (file) => readFileSync(join(root, file), "utf8");
const has = (file) => existsSync(join(root, file));

if (!has("package.json")) {
  console.error(`No package.json in ${root}. Run this from the project folder, or pass its path.`);
  process.exit(2);
}

// ---------------------------------------------------------------- Dependencies

const pkg = JSON.parse(read("package.json"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };

/** Compares what is locked (or, without a lockfile, what the range starts at). */
const lock = has("package-lock.json") ? JSON.parse(read("package-lock.json")) : undefined;
const versionOf = (name) => {
  const text = lock?.packages?.[`node_modules/${name}`]?.version ?? deps[name] ?? "";
  const match = String(text).match(/(\d+)(?:\.(\d+))?/);
  return match ? [Number(match[1]), Number(match[2] ?? 0)] : undefined;
};
const below = (name, major, minor = 0) => {
  const v = versionOf(name);
  return v && (v[0] < major || (v[0] === major && v[1] < minor));
};

const REPLACED = {
  "framer-motion": "renamed to `motion` (import from motion/react); CSS transitions cover most needs",
  "tailwindcss-animate": "does not support Tailwind 4; use `tw-animate-css`",
  autoprefixer: "built into Tailwind 4; remove it",
  "postcss-import": "built into Tailwind 4; remove it",
  moment: "in maintenance only; use lib/format.ts, or date-fns for more",
  "react-beautiful-dnd": "archived and broken on React 19; use `@dnd-kit/react`",
  "react-query": "renamed to `@tanstack/react-query`",
  "react-table": "renamed to `@tanstack/react-table`",
  "@next/font": "removed; use `next/font`",
  "next-transpile-modules": "built into Next; remove it",
  exceljs: "unmaintained and pulls in vulnerable packages; export CSV, or ask engineering",
  "react-helmet": "use the Next `metadata` export",
  request: "deprecated; use fetch",
  cn: "added by the shadcn CLI, and drops our own sizes such as text-body; import cn from @/lib/utils and run npm uninstall cn",
  uuid: "use crypto.randomUUID()",
};
for (const [name, advice] of Object.entries(REPLACED)) if (deps[name]) add("error", "replaced-package", "package.json", `${name}: ${advice}`);

if (deps.xlsx && !/cdn\.sheetjs\.com/.test(deps.xlsx)) add("error", "replaced-package", "package.json", "xlsx: the npm copy is abandoned and has known vulnerabilities; export CSV, or ask engineering");
if (!deps.next) add("error", "stack", "package.json", "this is not a Next.js project; start from the Modus starter");
if (below("next", 16)) add("error", "stack", "package.json", "next is older than 16");
if (below("react", 19)) add("error", "stack", "package.json", "react is older than 19");
if (deps["react-dom"] && versionOf("react")?.join() !== versionOf("react-dom")?.join()) add("error", "stack", "package.json", "react and react-dom must be the same version");
if (below("@types/react", 19)) add("error", "stack", "package.json", "@types/react is older than 19, so types will not match React");
if (below("tailwindcss", 4)) add("error", "stack", "package.json", "tailwindcss is older than 4");
if (deps["eslint-config-next"] && versionOf("eslint-config-next")?.join() !== versionOf("next")?.join()) add("error", "stack", "package.json", "eslint-config-next must match the version of next");
if (versionOf("typescript") && !below("typescript", 6, 1)) add("error", "too-new", "package.json", "typescript 6.1 and later is not supported by eslint-config-next 16; use ^5.9.3");
if (versionOf("eslint")?.[0] >= 10) add("error", "too-new", "package.json", "eslint 10 is not supported by the plugins in eslint-config-next 16; use ^9.39.5");

for (const [name, range] of Object.entries(deps)) {
  if (/^(latest|next|canary|\*|x|)$/.test(range) || /^>/.test(range)) add("error", "loose-version", "package.json", `${name}: "${range}" installs something different every time; use a version such as ^1.2.3`);
}
if (/\bnext lint\b/.test(JSON.stringify(pkg.scripts ?? {}))) add("error", "stack", "package.json", "`next lint` was removed in Next 16; the script should be `eslint .`");
if (pkg.overrides || pkg.resolutions) add("warning", "overrides", "package.json", "overrides force versions that packages did not ask for; say why in HANDOVER.md");

if (!lock) add("error", "lockfile", "package-lock.json", "missing, so every install can resolve differently; restore it from the starter or run npm install");
else {
  const locked = lock.packages?.[""] ?? {};
  const same = (a = {}, b = {}) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
  if (!same(pkg.dependencies, locked.dependencies) || !same(pkg.devDependencies, locked.devDependencies)) add("error", "lockfile", "package-lock.json", "out of step with package.json; run npm install and keep both files");
  for (const [path, entry] of Object.entries(lock.packages ?? {})) {
    // eslint 9 is the one known case: see the too-new rule above.
    if (entry.deprecated && path !== "node_modules/eslint") add("warning", "deprecated-package", "package-lock.json", `${path.replace(/^.*node_modules\//, "")}@${entry.version}: ${entry.deprecated}`);
  }
}
for (const other of ["yarn.lock", "pnpm-lock.yaml", "bun.lock", "bun.lockb"]) if (lock && has(other)) add("error", "lockfile", other, "two package managers; keep package-lock.json and delete this");
if (has(".npmrc") && /legacy-peer-deps|^\s*force\s*=|allow-remote\s*=\s*all|strict-ssl\s*=\s*false/m.test(read(".npmrc"))) add("error", "npmrc", ".npmrc", "hides version conflicts or lowers install safety; remove the setting and fix the versions");
for (const file of ["tailwind.config.js", "tailwind.config.ts", "tailwind.config.mjs", "tailwind.config.cjs"]) if (has(file)) add("error", "stack", file, "Tailwind 4 is configured in app/globals.css; move the values there and delete this file");
if (has("pages/_app.tsx") || has("pages/_app.js") || has("src/pages/_app.tsx")) add("error", "stack", "pages/", "use the App Router (app/), not pages/");
for (const file of ["next.config.ts", "next.config.js", "next.config.mjs"]) if (has(file) && /ignoreBuildErrors|ignoreDuringBuilds/.test(read(file))) add("error", "hidden-errors", file, "the build is told to ignore errors; remove that and fix them");

// ---------------------------------------------------------------- Code and design

const SKIP = new Set(["node_modules", ".next", ".git", "out", "build", "dist", "coverage", "public"]);
const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP.has(entry.name)) walk(join(dir, entry.name));
    } else if (/\.(tsx|jsx|ts|js|css)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) files.push(join(dir, entry.name));
  }
};
walk(root);

const OFF_PALETTE = "slate|zinc|neutral|stone|orange|yellow|lime|emerald|teal|cyan|sky|indigo|violet|purple|fuchsia|pink|rose";
const PREFIX = "(?:bg|text|border|ring|fill|stroke|from|via|to|divide|outline|decoration|shadow|accent|caret)";

/** [level, rule, pattern, message, where it does not apply] */
const RULES = [
  ["error", "off-palette", new RegExp(`\\b${PREFIX}-(?:${OFF_PALETTE})-\\d{2,3}\\b`), "colour outside the palette; use gray, blue, red, amber or green"],
  ["error", "gradient", /\b(?:bg-(?:gradient|linear|radial|conic)-|bg-clip-text)|(?:linear|radial|conic)-gradient\(/, "no gradients"],
  ["error", "hard-coded-colour", /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b(?!["'`]?\s*\/)/i, "hex colour in a component; use a token, or charts/palette.ts for chart marks", /globals\.css$|palette\.ts$|\.svg$/],
  ["error", "dynamic-class", /\b(?:bg|text|border|ring|w|h|p|m|gap|grid-cols)-\$\{/, "Tailwind cannot see class names built from pieces, so the style goes missing; map to full class names"],
  ["error", "emoji", /\p{Extended_Pictographic}(?<![©®™↔-↪])/u, "no emoji in the interface; use a lucide icon or nothing"],
  ["error", "capitals", /\buppercase\b|\btracking-(?:wide|wider|widest)\b|text-transform:\s*uppercase/, "sentence case only; no capitals or wide letter spacing"],
  ["error", "small-text", /\btext-\[(?:[0-9]|10)(?:\.\d+)?px\]/, "text under 11px"],
  ["error", "hidden-errors", /@ts-nocheck|@ts-ignore/, "fix the type instead of hiding it"],
  ["error", "click-div", /<(?:div|span|li|tr|td|p)\b[^>]*\bonClick=/, "use a <button> or <Link>, so it works from the keyboard"],
  ["error", "wrong-cn", /from ["']cn["']/, "import cn from \"@/lib/utils\"; the `cn` package drops our own sizes such as text-body"],
  ["error", "tailwind-3", /@tailwind (?:base|components|utilities)|\b(?:bg|text|border)-opacity-\d|\bflex-shrink-|\bflex-grow-/, "Tailwind 3 syntax; see references/stack.md"],
  ["error", "placeholder", /lorem ipsum|\bfoo bar\b|john doe|jane doe|acme (?:corp|inc)/i, "placeholder content; write realistic sample data"],
  ["warning", "odd-size", /\b(?:text|rounded)-\[\d+(?:\.\d+)?(?:px|rem)\]/, "one-off size; use a step from globals.css"],
  ["warning", "odd-spacing", /(?:^|[\s"'`:])-?(?:p|m)[trblxy]?-\[\d+(?:\.\d+)?px\]|\b(?:gap|space)(?:-[xy])?-\[\d+(?:\.\d+)?px\]/, "one-off spacing; use the 4px scale"],
  ["warning", "missing-step", /\btext-(?:xl|[3-9]xl)\b|\brounded-(?:2xl|3xl|4xl)\b|(?:^|[\s"'`:])shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl))?(?=[\s"'`])/, "this step is switched off in globals.css, so it does nothing"],
  ["warning", "heavy-type", /\bfont-(?:bold|extrabold|black)\b/, "weights stop at 600, and 600 is for figures; headings are 500"],
  ["warning", "motion", /\btransition-all\b|\banimate-(?:bounce|ping)\b|\bhover:(?:-translate|scale)-/, "name the property that changes, and do not move things on hover"],
  ["warning", "glass", /\bbackdrop-blur/, "no blur effects"],
  ["warning", "side-stripe", /\bborder-[lr]-(?:[2-9]|\[)/, "no coloured side stripes on cards or alerts"],
  ["warning", "faint-text", /\btext-gray-[34]00\b/, "too light to read as text on white; use text-gray-500 (icons may use 400, dark tooltips 300)", /components\/(?:blocks|charts|app)\//],
  ["warning", "exclamation", />[^<>{}=]*[a-z]!\s*</i, "no exclamation marks in interface text"],
  ["warning", "loose-type", /:\s*any\b|\bas any\b|<any>/, "give it a real type"],
  ["warning", "debug", /\bconsole\.(?:log|debug)\(/, "leftover debugging"],
  ["warning", "unstable-render", /\bMath\.random\(\)|\bnew Date\(\)|\bDate\.now\(\)/, "gives a different result on the server and in the browser if used while rendering; use fixed sample values"],
  ["warning", "plain-img", /<img\b/, "use next/image"],
];

for (const path of files) {
  const name = relative(root, path).split(sep).join("/");
  if (name === "scripts/check.mjs" || /\.config\.[cm]?[jt]s$/.test(name)) continue;
  const lines = readFileSync(path, "utf8").split("\n");
  // An opening tag can span lines, so the click rule also looks at each tag as a whole.
  lines.forEach((line, i) => {
    if (/^\s*(?:\/\/|\*|\/\*|\{\/\*)/.test(line)) return;
    for (const [level, rule, pattern, message, except] of RULES) {
      if (except?.test(name) || !pattern.test(line)) continue;
      if (`${lines[i - 1] ?? ""}\n${line}`.includes(`modus-allow: ${rule}`)) continue;
      add(level, rule, `${name}:${i + 1}`, message);
    }
  });
  if (/\.(tsx|jsx)$/.test(name)) {
    const text = lines.join("\n");
    for (const tag of text.matchAll(/<(?:div|span|li|tr|td|p)\n(?:(?!\n\s*\/?>|<)[\s\S])*?\bonClick=/g)) {
      if (!/role=/.test(tag[0])) add("error", "click-div", `${name}:${text.slice(0, tag.index).split("\n").length}`, "use a <button> or <Link>, so it works from the keyboard");
    }
  }
}

// ---------------------------------------------------------------- Report

const errors = found.filter((f) => f.level === "error");
const warnings = found.filter((f) => f.level === "warning");
for (const [title, list] of [["Must fix", errors], ["Worth a look", warnings]]) {
  if (!list.length) continue;
  console.log(`\n${title}`);
  const byRule = Map.groupBy(list, (f) => `${f.rule}|${f.message}`);
  for (const group of byRule.values()) {
    console.log(`  ${group[0].rule}: ${group[0].message}`);
    for (const f of group.slice(0, 8)) console.log(`    ${f.where}`);
    if (group.length > 8) console.log(`    and ${group.length - 8} more`);
  }
}
console.log(`\nModus check: ${errors.length} to fix, ${warnings.length} worth a look, ${files.length} files read.`);
process.exit(errors.length ? 1 : 0);
