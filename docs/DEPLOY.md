# Запуск vnedreno.by: домен, хостинг, верификация

Что уже готово в проекте:

- 16 статических страниц + `404.html` в `dist/`
- `robots.txt` с `Host: https://vnedreno.by`, `Clean-param` и `Sitemap`
- `sitemap.xml` со всеми 16 URL и приоритетами
- `canonical`, OG, Twitter, Schema.org (Organization, Service, BlogPosting, BreadcrumbList, FAQPage) на каждой странице
- `public/.htaccess` — HTTPS, без www, слэш в конце каталога, 404, кеш, gzip
- `public/_headers` — те же заголовки для Cloudflare Pages / Netlify
- поддержка счётчика Яндекс.Метрики и кодов верификации через переменные окружения

Ниже — шаги, которые требуют вашего аккаунта или оплаты.

---

## 1. Купить домен vnedreno.by

1. Откройте [hoster.by](https://hoster.by) → «Домены» → проверьте `vnedreno.by`.
2. Если свободен — оформите на физлицо. Для зоны `.by` нужны паспортные данные (серия/номер) и e-mail; оплата картой или ЕРИП.
   Ориентир по цене: ~39 BYN за первый год, продление похожее — сверьтесь с калькулятором на сайте.
3. Если занят — не берите похожий «с дефисом». Запасные варианты на момент проверки: `promii.by`, `neiroprom.by`, `aizavod.by`.
   После покупки домена поменяйте `url` в `src/content.js` и пересоберите сайт — canonical, sitemap и robots обновятся автоматически.

> Домен нужен до верификации в Яндекс.Вебмастере и Google Search Console: без него сайт не считается «своим» и не получает регион.

## 2. Хостинг

Рекомендуемый вариант — виртуальный хостинг hoster.by (Apache + PHP, поддерживает `.htaccess`, FTP и Let's Encrypt):

1. Купите минимальный тариф «Хостинг сайтов» (от ~5 BYN/мес). Для статики ресурсов хватает с запасом.
2. В панели создайте сайт `vnedreno.by`, привяжите купленный домен.
3. Включите бесплатный SSL Let's Encrypt для `vnedreno.by` и `www.vnedreno.by`.
4. DNS: если домен у hoster.by — достаточно их NS. Если домен в другом месте — пропишите:
   - `A` для `@` → IP хостинга из панели;
   - `CNAME` для `www` → `vnedreno.by`.
   TTL 3600. Обновление DNS занимает до 24 часов, обычно 1–2 часа.

Альтернатива без оплаты хостинга — Cloudflare Pages: залейте `dist/` в Git-репозиторий, подключите Pages, добавьте custom domain `vnedreno.by`, DNS переведите на Cloudflare. Файл `_headers` подхватится автоматически. Минус — настройка дольше, плюс — бесплатно и быстрый CDN.

## 3. Загрузка сайта

```bash
npm run build
```

Загрузите **содержимое** папки `dist/` (не саму папку) в корень сайта (`public_html` / `www`) по FTP (FileZilla) или через файловый менеджер панели.

Важно:

- включите показ скрытых файлов в FileZilla — `.htaccess` должен уехать на сервер;
- после загрузки структура должна быть такой: `public_html/index.html`, `public_html/normokontrol/index.html`, `public_html/assets/…`, `public_html/404.html`;
- не загружайте `dist` как вложенную папку, иначе сайт откроется по `/dist/`.

Проверка в терминале:

```bash
curl -I https://vnedreno.by/
curl -I https://vnedreno.by/normokontrol/
curl -I https://vnedreno.by/nesushchestvuyushchaya-stranica/
```

Ожидаемо: первые два — `200`, третий — `404` (страница `404.html`). Если третий отдаёт `200` — не сработал `ErrorDocument`, проверьте, что `.htaccess` загружен и `AllowOverride` включён (в shared-хостинге включён по умолчанию).

Для VPS с nginx конфиг:

```nginx
server {
  listen 80;
  server_name vnedreno.by www.vnedreno.by;
  return 301 https://vnedreno.by$request_uri;
}

server {
  listen 443 ssl http2;
  server_name www.vnedreno.by;
  return 301 https://vnedreno.by$request_uri;
}

server {
  listen 443 ssl http2;
  server_name vnedreno.by;
  root /var/www/vnedreno/dist;
  index index.html;
  error_page 404 /404.html;

  location / {
    try_files $uri $uri/ $uri/index.html =404;
  }
  location ~* \.(js|css|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }
  location ~* \.html$ {
    add_header Cache-Control "no-cache";
  }
  gzip on;
  gzip_types text/css application/javascript application/json image/svg+xml;
}
```

## 4. Яндекс.Вебмастер

1. [webmaster.yandex.ru](https://webmaster.yandex.ru) → «Добавить сайт» → `https://vnedreno.by`.
2. Верификация — выберите **DNS-запись** (не требует пересборки): добавьте TXT-запись у регистратора со значением, которое покажет Вебмастер.
   Если хотите meta-тег — соберите сайт с кодом и заново загрузите `dist/`:
   ```bash
   YANDEX_VERIFICATION=ваш_код npm run build
   ```
3. После подтверждения: «Индексирование» → «Файлы Sitemap» → добавьте `https://vnedreno.by/sitemap.xml`.
4. «Индексирование» → «Переобход страниц» → вставьте все 16 URL из `dist/sitemap.xml`.
5. **«Региональность»** → выберите Брест / Брестскую область. Это ключевой шаг для локальной выдачи: без региона сайт не попадёт в «брестские» результаты.
6. «Настройки» → проверьте, что зеркало — `https://vnedreno.by` (без www и http).

## 5. Google Search Console

1. [search.google.com/search-console](https://search.google.com/search-console) → «Добавить ресурс» → «Префикс URL» → `https://vnedreno.by/`.
2. Верификация — DNS TXT (`google-site-verification=…`) или HTML-файл в `public/` (тогда он попадёт в `dist/` при следующей сборке).
   Вариант с meta-тегом:
   ```bash
   GOOGLE_VERIFICATION=ваш_код npm run build
   ```
3. «Файлы Sitemap» → `sitemap.xml` → отправить.
4. «Проверка URL» → вставьте главную и 2–3 услуги → «Запросить индексирование».

## 6. Яндекс.Метрика

1. [metrika.yandex.ru](https://metrika.yandex.ru) → создайте счётчик для `vnedreno.by`, включите «Вебвизор», карту кликов и внешние ссылки.
2. Соберите сайт с номером счётчика и загрузите `dist/`:
   ```bash
   YANDEX_METRIKA_ID=12345678 npm run build
   ```
3. Создайте цели:
   - отправка формы заявки;
   - клик по телефону (`tel:`);
   - переход в Telegram;
   - клик по кнопке «Обсудить пилот».

Без целей реклама в Директе не сможет оптимизироваться по конверсиям.

## 8. Финальный чек-лист

- [ ] `https://vnedreno.by/` открывается по HTTPS, без www
- [ ] `/.htaccess` на сервере, неизвестный URL отдаёт 404
- [ ] `robots.txt` и `sitemap.xml` отдаются с 200
- [ ] Вебмастер: сайт подтверждён, регион — Брест, sitemap принят, переобход отправлен
- [ ] Search Console: sitemap принят, индексирование запрошено
- [ ] Метрика: счётчик ловит визиты, цели срабатывают
- [ ] В «Яндекс.Бизнесе» и 2ГИС указан сайт `https://vnedreno.by`

Индексация обычно занимает 1–4 недели. Позиции по низкоконкурентным инженерным запросам в Бресте начинают двигаться через 4–8 недель, устойчивый результат — 3–6 месяцев при регулярных публикациях и внешних сигналах.
