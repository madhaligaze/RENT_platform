// Публикует папку admin/ или backend/ в её отдельный репозиторий (Railway деплоит оттуда).
//   pnpm publish:admin     → https://github.com/madhaligaze/RENT_platform_admin   (ветка main)
//   pnpm publish:backend   → https://github.com/madhaligaze/RENT_platform_backend (ветка main)
// История папки выделяется через `git subtree split`, поэтому публикуется только закоммиченное.
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const targets = {
  admin: { remote: "admin-repo", url: "https://github.com/madhaligaze/RENT_platform_admin.git" },
  backend: { remote: "backend-repo", url: "https://github.com/madhaligaze/RENT_platform_backend.git" },
};

const dir = process.argv[2];
const t = targets[dir];
if (!t) {
  console.error("Использование: node scripts/publish.mjs <admin|backend>");
  process.exit(1);
}

const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const step = (msg) => console.log(`\n▸ ${msg}`);

step("проверяю, что общий код синхронизирован");
execFileSync("node", ["scripts/sync-shared.mjs", "--check"], { cwd: root, stdio: "inherit" });

step(`проверяю, что в ${dir}/ нет незакоммиченных изменений`);
const dirty = git("status", "--porcelain", "--", dir, "shared");
if (dirty) {
  console.error(`Сначала закоммитьте изменения:\n${dirty}`);
  process.exit(1);
}

const remotes = git("remote").split("\n");
if (!remotes.includes(t.remote)) {
  step(`добавляю remote ${t.remote} → ${t.url}`);
  git("remote", "add", t.remote, t.url);
}

step(`выделяю историю ${dir}/`);
const branch = `publish/${dir}`;
// Ветку пересоздаём: выделение детерминировано, обычный пуш остаётся fast-forward.
if (git("branch", "--list", branch)) git("branch", "-D", branch);
const sha = git("subtree", "split", `--prefix=${dir}`, "-b", branch);
console.log(`  коммит ${sha.slice(0, 7)}`);

// --force — только после переписывания истории основного репозитория.
const force = process.argv.includes("--force");
step(`отправляю в ${t.url} (main)${force ? " — с перезаписью истории" : ""}`);
execFileSync("git", ["push", ...(force ? ["--force-with-lease"] : []), t.remote, `${branch}:main`], { cwd: root, stdio: "inherit" });
console.log(`\n✓ ${dir}/ опубликован. Railway пересоберёт сервис из ${t.url}`);
