// Правило «Длинное тире не писать» (CLAUDE.md): находит и заменяет U+2014 на «-».
//   node scripts/no-em-dash.mjs           - проверить (код 1, если нашлось)
//   node scripts/no-em-dash.mjs --fix     - заменить
// AGENTS.md пропускается: его генерирует Next.js и восстанавливает при каждом `next dev`.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fix = process.argv.includes("--fix");
const DASH = String.fromCharCode(0x2014); // кодом, чтобы замена не задела сам скрипт
const skipDirs = new Set(["node_modules", ".next", "dist", ".git", ".data", "vendor", "meta"]);
const exts = /\.(ts|tsx|mjs|js|css|md|json|sql|yaml|yml|example)$|^Dockerfile$|^\.env\.example$|^\.dockerignore$|^\.gitignore$/;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return skipDirs.has(name) ? [] : walk(full);
    if (name === "AGENTS.md" || name === "pnpm-lock.yaml") return [];
    return exts.test(name) ? [full] : [];
  });
}

let files = 0;
let hits = 0;
for (const file of walk(root)) {
  const text = readFileSync(file, "utf8");
  if (!text.includes(DASH)) continue;
  const n = text.split(DASH).length - 1;
  files++;
  hits += n;
  console.log(`${path.relative(root, file)}: ${n}`);
  if (fix) writeFileSync(file, text.replaceAll(` ${DASH} `, " - ").replaceAll(DASH, "-"));
}
console.log(`${fix ? "заменено" : "найдено"}: ${hits} в ${files} файлах`);
if (!fix && hits) process.exit(1);
