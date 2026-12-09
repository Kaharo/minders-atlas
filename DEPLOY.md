# Запуск за три шага

```
пуш в GitHub ──► Vercel собирает и выкладывает сайт сам (Git-интеграция)
без базы:      данные из data/*.json и atlas-pulse.json внутри функции · всё читается, аккаунты не сохраняются
с Turso:       + аккаунты, избранное, прогресс, полный архив Пульса
```

## 1. Загрузить код в GitHub
Репозиторий `Kaharo/minders-atlas` уже создан и пустой. Любой из способов:

- **GitHub Desktop:** File → Add Local Repository → выбрать распакованную папку → Publish.
- **Терминал:**
  ```bash
  git init -b main && git add . && git commit -m "atlas v2"
  git remote add origin https://github.com/Kaharo/minders-atlas.git && git push -u origin main
  ```
- Через сайт (Add file → Upload files) не подходит: скрытая папка `.github` с ботами не загрузится.

## 2. Сказать мне «запушил»
Я привяжу репозиторий к Vercel. Дальше каждый пуш в `main` сам становится новой версией сайта, каждый PR получает превью-ссылку. Через пару минут сайт откроется по адресу вида `minders-atlas.vercel.app`; `/api/health` покажет `storage: memory`.

## 3. База (когда понадобятся аккаунты)
Vercel → проект → Storage → Marketplace → **Turso** → Create. Vercel сам создаст базу и положит `TURSO_DATABASE_URL` и `TURSO_AUTH_TOKEN` в переменные проекта. Затем:
- GitHub → Settings → Secrets → добавить те же две переменные (нужны боту `db`, который заливает контент после каждого Merge).
- Actions → `db` → Run workflow: применит схему и зальёт данные. `/api/health` покажет `storage: turso`.

## Боты (по желанию)
Секреты GitHub `ANTHROPIC_API_KEY` и `AA_API_KEY` включают ежедневный Пульс с разборами персон, еженедельные черновики записей и сверку рейтингов. Без них сайт работает, Пульс пустой.
Settings → Actions → General → Workflow permissions: Read and write + «Allow GitHub Actions to create and approve pull requests».

## Домен
Не берите `.kz`: сайт на `.kz` обязан физически размещаться в Казахстане. Начните с `*.vercel.app`, потом `.com` или `.ai` через Vercel → Domains.

## Если что-то сломалось
- Сайт открывается, а данных нет: Vercel → Deployments → лог функции `api/index`.
- Упал `db`: истёк токен Turso, пересоздайте в Vercel → Storage.
- Откат: Vercel → Deployments → Promote to Production у предыдущего.

## minders lab: обучение и закрытые материалы

Сайт теперь — minders lab: главная `/`, «О нас» `/about`, Atlas `/atlas/…` (адреса прежние, «Об Atlas» — `/atlas/about`), обучение `/learning`.

Аккаунты участников, приглашения и файлы материалов хранятся в базе Turso (шаг 3 выше). Без неё всё работает, но сбрасывается при каждом перезапуске функции.

Переменные в Vercel → Settings → Environment Variables:
- `ADMIN_KEY` — длинный секрет (от 16 символов) для входа в `/admin`. Никому не передавать.
- `ADMIN_EMAIL` — необязательно, email аккаунта администратора (по умолчанию admin@minderslab.com).

После мерджа бот `db` применит миграцию `0003_learning.mjs`. Затем:
1. Откройте `/admin`, введите ключ.
2. «Материалы занятий»: загрузите файлы (до 3 МБ) и выберите, кому видно: участникам или только преподавателю.
3. «Персональная ссылка»: имя и email участника → ссылка `/join/…`. Она одноразовая, действует 14 дней, при первом открытии привязывается к аккаунту этого email. Для второго устройства выпустите новую ссылку на тот же email.
