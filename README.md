# ORYN - платформа аренды коммерческих помещений

Три сервиса + Postgres на Railway. Вся разработка - в этом репозитории:

| папка | что это | репозиторий для деплоя | порт локально |
|---|---|---|---|
| **/** (корень) | **витрина**: главная, каталог, страницы объектов, заявки. RU / KZ / EN | [RENT_platform](https://github.com/madhaligaze/RENT_platform) | 3000 |
| **admin/** | **админка** владельца: объекты, фото, статусы, заявки, тексты, типы помещений | [RENT_platform_admin](https://github.com/madhaligaze/RENT_platform_admin) | 3001 |
| **backend/** | **API**: единственный сервис с доступом к Postgres, R2, Telegram, почте | [RENT_platform_backend](https://github.com/madhaligaze/RENT_platform_backend) | 4000 |
| **shared/** | общие типы API и утилиты - источник истины, копируется во все три проекта | - | - |

```
витрина ──GET /public/*──▶ бэкенд ◀──/admin/* (токен)── админка
   ▲                         │
   └──── POST /api/revalidate┘   (после каждого изменения в админке)
                             │
                    Postgres · Cloudflare R2 · Telegram · SMTP
```

**Стек:** Next.js 16 (Cache Components / PPR), React 19, Tailwind 4, GSAP + Lenis, MapLibre · Fastify 5, Drizzle ORM, Postgres, sharp.

## Локальный запуск

```bash
pnpm setup   # зависимости всех трёх проектов
pnpm dev     # база + бэкенд + витрина + админка
```

- витрина - http://localhost:3000
- админка - http://localhost:3001 - вход `admin@local` / `admin12345`
- API - http://localhost:4000

`pnpm dev` поднимает локальный Postgres (PGlite, данные в `.data/`), бэкенд сам накатывает миграции и демо-объекты. Docker не нужен. Чистая база - удалить `.data/`.

## Как дорабатывать

1. Правите код в нужной папке. Общие типы и утилиты - **только в `shared/`**, потом `pnpm sync:shared`.
2. `pnpm check:all` - синхронизация shared + типы всех трёх проектов.
3. Коммит и `git push` - Railway пересоберёт **витрину**.
4. `pnpm publish:admin` / `pnpm publish:backend` - выкладывают папку в её репозиторий (через `git subtree`), Railway пересоберёт сервис.

Новая миграция БД: правите `backend/src/db/schema.ts` → `pnpm --dir backend db:generate`.

## Деплой (Railway, один проект)

| сервис | источник | переменные |
|---|---|---|
| Postgres | шаблон Railway | - |
| backend | репо RENT_platform_backend | `backend/.env.example` |
| site | репо RENT_platform | `.env.example` |
| admin | репо RENT_platform_admin | `admin/.env.example` |

Сервисы общаются по внутренней сети Railway (`*.railway.internal`).
Настройки сборки и проверки живости хранятся в самих сервисах Railway (`railway.json` не используется - Railway отключает его с 01.12.2026): сборка - `Dockerfile`, проверка - `/api/health` у витрины и админки, `/health` у бэкенда. Общие секреты: `REVALIDATE_SECRET` и `PUBLIC_API_KEY` - одинаковые у backend и site.

### Cloudflare R2 (фото)

1. R2 → Create bucket → Settings → Public access (свой домен или `r2.dev`).
2. Manage API tokens → токен *Object Read & Write* на бакет.
3. `R2_*` - в переменные **бэкенда**.

### Telegram

@BotFather → `/newbot` → токен в `TELEGRAM_BOT_TOKEN` бэкенда → бота в группу → ID группы в админке (Контент сайта → Уведомления → «Отправить тест»).

## Что владелец меняет без программиста

Объекты (тексты на 3 языках, фото с телефона, планировки, точка на карте, цена, статус), типы помещений и их характеристики, районы и удобства, тексты и фото главной, контакты, SEO, уведомления, пользователи.

Демо-фото и промпты для генерации - `docs/image-prompts.md`, файлы кладутся в `backend/seed/images/`.
