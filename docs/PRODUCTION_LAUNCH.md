# Askar Auto — План запуска в продакшн (10 000+ посетителей/день)

## 1. Архитектура: два домена, одна БД
- **Публичная витрина:** `askarauto.kg` — Next.js App Router (Vercel или Cloudflare Pages/Workers), кэш на Edge, ISR-ревалидация при изменении авто в админке. Код CRM и путь `/admin` полностью исключены из публичного билда.
- **Панель управления:** `admin.askarauto.kg` — отдельный билд того же репозитория (или монорепо-приложение) за **Cloudflare Access** (белый список email/IP) + **Supabase Auth (TOTP 2FA)**.

## 2. База данных (Supabase / PostgreSQL)
1. Создайте проект в Supabase (ближайший регион: Frankfurt `eu-central-1` или Singapore `ap-southeast-1`).
2. В SQL Editor по очереди выполните:
   - [`supabase/schema.sql`](../supabase/schema.sql) — таблицы, индексы и политики Row Level Security (RLS).
   - [`supabase/seed.sql`](../supabase/seed.sql) — начальный автопарк (14 авто), официальные менеджеры (Бишкек / Ош) и курс `USD → KGS`.
3. В политиках `Admin full access *` замените `auth.role() = 'authenticated'` на строгую проверку роли из JWT (`auth.jwt()->'app_metadata'->>'role' in ('owner', 'manager')`).

## 3. Хранение фото (Cloudflare R2 / Supabase Storage)
- Создайте публичный бакет `cars` с кэш-заголовком `Cache-Control: public, max-age=31536000, immutable`.
- При загрузке в админке прогоняйте изображения через серверный обработчик (или Cloudflare Images / `sharp`): ресайз до `1600×1000`, конвертация в `WebP`, **автоматическое удаление EXIF/GPS-метаданных** с фото продавцов.

## 4. Заявки, анти-спам и Telegram-уведомления
1. На форме **«Продать / Подобрать авто»** включите **Cloudflare Turnstile** и проверяйте токен на серверном роуте `POST /api/leads`.
2. Добавьте rate-limit (Upstash Redis / Cloudflare Rate Limiting): например, не более 5 заявок с одного IP за 10 минут.
3. После сохранения заявки в `public.leads` отправляйте сообщение в закрытую Telegram-группу менеджеров с помощью `formatTelegramLeadMessage(lead)` из [`lib/dataRepository.ts`](../lib/dataRepository.ts).

## 5. Переменные окружения (`.env.local` / Vercel)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<server-only-service-role-key>
TURNSTILE_SECRET_KEY=<server-only-turnstile-secret>
TELEGRAM_BOT_TOKEN=<server-only-bot-token>
TELEGRAM_LEADS_CHAT_ID=<group-chat-id>
```
> Никогда не добавляйте префикс `NEXT_PUBLIC_` к сервисным ключам, токенам Telegram и секретам Turnstile.

## 6. Проверка перед переключением DNS
- [ ] Проверена 2FA на аккаунте владельца и менеджеров.
- [ ] Включён Cloudflare SSL/TLS (`Full (strict)`) и HSTS.
- [ ] Настроены ежедневные авто-бэкапы БД и выгрузка CSV/JSON из раздела «Настройки».
- [ ] Подключены Яндекс.Метрика / GA4 с целями: клик в WhatsApp, звонок, отправка заявки `#REQ`, генерация Stories-карточки.
