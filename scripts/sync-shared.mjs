// Копирует общий код из /shared в три проекта: витрину (src/shared), админку и бэкенд.
// Каждый проект живёт в своём репозитории и деплоится отдельно, поэтому копии коммитятся вместе с ним.
//   node scripts/sync-shared.mjs          - скопировать
//   node scripts/sync-shared.mjs --check  - проверить, что копии не отстали (для CI / перед публикацией)
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "shared");
const check = process.argv.includes("--check");

/** Куда и что копировать. Бэкенду не нужны React-компоненты, стили и clsx. */
const targets = [
  { dir: "src/shared", skip: [] },
  { dir: "admin/src/shared", skip: [] },
  { dir: "backend/src/shared", skip: ["ui", "styles", "cn.ts"] },
];

const header = (file) =>
  file.endsWith(".css")
    ? "/* АВТОКОПИЯ из /shared основного репозитория - правьте там и запустите `pnpm sync:shared`. */\n"
    : "// АВТОКОПИЯ из /shared основного репозитория - правьте там и запустите `pnpm sync:shared`.\n";

function walk(dir, rel = "") {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    const r = rel ? `${rel}/${name}` : name;
    return statSync(full).isDirectory() ? walk(full, r) : [r];
  });
}

const files = walk(src);
let stale = 0;
for (const t of targets) {
  for (const rel of files) {
    if (t.skip.some((s) => rel === s || rel.startsWith(`${s}/`))) continue;
    const dest = path.join(root, t.dir, rel);
    const content = header(rel) + readFileSync(path.join(src, rel), "utf8");
    const current = existsSync(dest) ? readFileSync(dest, "utf8") : null;
    if (current === content) continue;
    if (check) {
      console.log(`устарело: ${path.join(t.dir, rel)}`);
      stale++;
      continue;
    }
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, content);
    console.log(`→ ${path.join(t.dir, rel)}`);
  }
}
if (check && stale) {
  console.error(`\n${stale} файл(ов) отстали от /shared. Запустите: pnpm sync:shared`);
  process.exit(1);
}
if (!check) console.log("shared синхронизирован");
