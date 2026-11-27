// Локальная разработка всех трёх сервисов одной командой: `pnpm dev`
//  1. общий Postgres (PGlite) на 127.0.0.1:5433 - данные в .data/pglite;
//  2. бэкенд http://localhost:4000 - сам накатывает миграции, создаёт владельца и демо-объекты;
//  3. когда бэкенд ответил на /health - витрина http://localhost:3000 и админка http://localhost:3001.
// Если задан DATABASE_URL (свой Postgres) - PGlite не запускается.
// Перед первым запуском: `pnpm setup` (ставит зависимости всех трёх проектов).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const color = { db: "\x1b[90m", backend: "\x1b[33m", site: "\x1b[36m", admin: "\x1b[35m", dev: "\x1b[32m" };
const reset = "\x1b[0m";
const log = (tag, line) => process.stdout.write(`${color[tag] ?? ""}[${tag}]${reset} ${line}\n`);

for (const dir of ["node_modules", "admin/node_modules", "backend/node_modules"]) {
  if (!existsSync(path.join(root, dir))) {
    log("dev", `нет ${dir} - сначала выполните: pnpm setup`);
    process.exit(1);
  }
}

let server;
let db;
let databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  const { PGlite } = await import("@electric-sql/pglite");
  const { PGLiteSocketServer } = await import("@electric-sql/pglite-socket");
  const dir = path.join(root, ".data", "pglite");
  mkdirSync(path.dirname(dir), { recursive: true });
  db = await PGlite.create(dir);
  server = new PGLiteSocketServer({ db, host: "127.0.0.1", port: 5433, maxConnections: 24 });
  try {
    await server.start();
  } catch (e) {
    if (e?.code === "EADDRINUSE") {
      log("db", "порт 5433 занят - похоже, `pnpm dev` уже запущен в другом окне. Остановите его (Ctrl+C) и повторите.");
      await db.close();
      process.exit(1);
    }
    throw e;
  }
  databaseUrl = "postgres://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable";
  log("db", `PGlite на 127.0.0.1:5433 (${path.relative(root, dir)})`);
}

const BACKEND = "http://localhost:4000";
const shared = { REVALIDATE_SECRET: process.env.REVALIDATE_SECRET ?? "dev-revalidate-secret", FORCE_COLOR: "1" };
const envs = {
  backend: {
    DATABASE_URL: databaseUrl,
    PORT: "4000",
    PUBLIC_URL: BACKEND,
    SITE_URL: "http://localhost:3000",
    ADMIN_URL: "http://localhost:3001",
    DATA_DIR: path.join(root, ".data"),
  },
  site: { BACKEND_URL: BACKEND, SITE_URL: "http://localhost:3000" },
  admin: { BACKEND_URL: BACKEND, SITE_URL: "http://localhost:3000" },
};

const children = [];
function run(tag, args, cwd) {
  const child = spawn("pnpm", args, {
    cwd: path.join(root, cwd),
    env: { ...process.env, ...shared, ...envs[tag] },
    shell: process.platform === "win32",
  });
  children.push(child);
  for (const stream of [child.stdout, child.stderr]) {
    let buf = "";
    stream?.on("data", (d) => {
      buf += d.toString();
      const lines = buf.split(/\r?\n/);
      buf = lines.pop() ?? "";
      lines.forEach((l) => l && log(tag, l));
    });
  }
  child.on("exit", (code) => code && log(tag, `остановлен с кодом ${code}`));
  return child;
}

/** На Windows `kill()` не трогает внуков (next dev, tsx) - гасим всё дерево процессов. */
function killTree(child) {
  if (child.exitCode !== null || !child.pid) return;
  if (process.platform === "win32") spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  else child.kill("SIGTERM");
}

async function shutdown(code = 0) {
  for (const c of children) killTree(c);
  await server?.stop().catch(() => {});
  await db?.close().catch(() => {});
  process.exit(code);
}
process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

run("backend", ["dev"], "backend");

// Ждём, пока бэкенд накатит миграции и поднимет HTTP.
const started = Date.now();
for (;;) {
  try {
    const r = await fetch(`${BACKEND}/health`);
    if (r.ok) break;
  } catch {}
  if (Date.now() - started > 180_000) {
    log("dev", "бэкенд не поднялся за 3 минуты - см. ошибки выше");
    await shutdown(1);
  }
  await new Promise((r) => setTimeout(r, 1000));
}

run("site", ["dev:site"], ".");
run("admin", ["dev"], "admin");
log("dev", "витрина → http://localhost:3000   админка → http://localhost:3001   API → http://localhost:4000");
