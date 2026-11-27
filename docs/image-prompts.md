# Промпты для демо-фотографий

Фото нужны для демо-наполнения и проверки визуала. Позже владелец заменит их своими через админку.

## Как сохранять

Кладите файлы в `backend/seed/images/` с именами из списка (`hero-desktop.jpg`, `obj-01-a.jpg` …). Формат jpg/png/webp — любой, скрипт наполнения сам пережмёт.

## Общий стиль — добавляйте к каждому промпту

> editorial architectural photography, Almaty Kazakhstan, soft overcast daylight, muted concrete and warm grey tones, natural colors, medium format camera, 35mm lens, straight verticals, high detail, no text, no logos, no watermarks, photorealistic

Люди — максимум 1–2 человека вдали, без лиц крупным планом.

---

## Главный экран

| файл | соотношение | промпт |
|---|---|---|
| `hero-desktop.jpg` | 21:9 | modern business center facade at blue hour, glass and travertine, Tien Shan mountains with snow in the background, wide establishing shot, calm empty plaza in front |
| `hero-mobile.jpg` | 9:16 | the same modern business center, vertical composition looking up along the glass facade, snowy mountains peeking behind, blue hour |

## Обложки категорий

| файл | соотношение | промпт |
|---|---|---|
| `cat-office.jpg` | 4:5 | bright empty open-space office, polished concrete floor, floor-to-ceiling windows with city and mountain view, nobody inside |
| `cat-warehouse.jpg` | 4:5 | class A logistics warehouse interior, 12 m ceilings, empty racking zones, epoxy floor with yellow markings, skylights |
| `cat-retail.jpg` | 4:5 | empty street retail space on ground floor, large shop windows facing a tree-lined avenue, white walls, ready for fit-out |
| `cat-industrial.jpg` | 4:5 | clean empty production hall with overhead crane beam, steel structure, concrete floor, high windows |

## Объекты (по 3 кадра на объект: a — общий, b — интерьер, c — деталь/вид)

| объект | файлы | промпт |
|---|---|---|
| 01 Офис 180 м², 7 этаж, open space | `obj-01-a/b/c.jpg` | a: business center tower exterior from street level · b: empty open-space office 180 m2, concrete ceiling, glass partitions · c: view from office window over Almaty to the mountains |
| 02 Офис 65 м², кабинеты | `obj-02-a/b/c.jpg` | a: mid-rise office building with stone facade, entrance with canopy · b: small office suite with three glass-walled rooms, wooden floor · c: reception corridor with soft light |
| 03 Склад класса А 2400 м² | `obj-03-a/b/c.jpg` | a: large modern warehouse exterior with loading docks and trucks parked far away · b: huge empty warehouse interior, 12 m clear height · c: loading dock gates with hydraulic ramps, close-up |
| 04 Тёплый склад 600 м² | `obj-04-a/b/c.jpg` | a: compact steel-panel warehouse building, light grey, industrial zone · b: heated warehouse interior, medium height, LED lighting · c: sectional door and small office block inside warehouse |
| 05 Street retail 120 м² | `obj-05-a/b/c.jpg` | a: ground-floor shop with big windows on a corner of a busy avenue, autumn trees · b: empty retail interior with white walls and track lighting · c: shopfront glass reflecting the street |
| 06 Производство 900 м² | `obj-06-a/b/c.jpg` | a: brick-and-steel production building exterior · b: production hall with crane beam, empty, clean · c: power cabinet and industrial ventilation detail |
| 07 Лофт-шоурум 300 м² | `obj-07-a/b/c.jpg` | a: converted industrial building with large arched windows · b: loft showroom with brick walls, steel columns, wooden floor · c: double-height space with mezzanine |
| 08 Мини-офис 35 м² | `obj-08-a/b/c.jpg` | a: modern business center lobby with reception desk · b: small bright office for 3–4 people, empty desks · c: shared lounge area with kitchen |
