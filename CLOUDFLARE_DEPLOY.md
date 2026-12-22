# دليل نشر موقع I CINEMA على Cloudflare (مع دومينك الخاص)

تحتوي هذه الحزمة على كامل ملفات المشروع المصدرية + نسخة مبنية جاهزة في `dist/` + دوال **Cloudflare Pages Functions** في `functions/` للحفاظ على الفهرسة التلقائية في جوجل (`SSR SEO` + `Schema.org` + `OpenGraph` + `sitemap.xml` + `robots.txt` + `/api/work`).

## الطريقة 1 (الموصى بها): Cloudflare Pages عبر Git أو Wrangler CLI
1. ارفع محتويات هذا المجلد إلى مستودع Git (GitHub / GitLab) أو انشره مباشرة عبر سطر الأوامر:
   ```bash
   npm install
   npm run build
   npx wrangler pages deploy dist --project-name=i-cinema
   ```
2. في إعدادات Cloudflare Pages (عند الربط عبر Git):
   - **Framework preset**: `None` أو `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. أضف **المتغيرات البيئية (Environment variables)** من لوحة Cloudflare Pages ← Settings ← Environment variables:
   - `SITE_URL` = `https://i-cinema.live` (أو دومينك الخاص بدون `/` في النهاية)
   - `TMDB_READ_ACCESS_TOKEN` أو `TMDB_API_KEY` *(يُوصى به بشدة على Cloudflare لضمان سرعة واستقرار جلب بيانات الأفلام والمسلسلات وقائمة `sitemap.xml`)*
4. لربط دومينك الخاص:
   - Cloudflare Pages ← Custom domains ← Set up a custom domain ← أدخل دومينك (مثل `i-cinema.live`).
   - سيتم تفعيل شهادة SSL تلقائياً.

## الطريقة 2 (اختياري): تشغيل خادم Node.js خلف Cloudflare Proxy
إذا أردت تشغيل `server.ts` مباشرة على خادم Node (VPS / Railway / Render / Fly.io):
```bash
npm install
npm run build
NODE_ENV=production SITE_URL="https://i-cinema.live" npm start
```
ثم وجّه سجل DNS الخاص بدومينك في Cloudflare نحو الخادم مع تفعيل السحابة البرتقالية (Proxied).

## اختبار سريع بعد النشر
```bash
curl -i https://i-cinema.live/robots.txt
curl -i https://i-cinema.live/sitemap.xml
curl -i "https://i-cinema.live/watch/%D9%85%D9%88%D9%84%D8%A7%D9%86%D8%A7"
```
