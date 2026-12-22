/**
 * Cloudflare Worker (Standalone ES Module — Zero Imports / Zero TypeScript / Zero env.ASSETS)
 * Ready to copy & paste directly into the Cloudflare Workers browser editor.
 *
 * Required Environment Variables in Worker Settings -> Variables and Secrets:
 *   - SITE_URL               (e.g. "https://i-cinema.live")
 *   - PAGES_ORIGIN           (e.g. "https://your-site.pages.dev" where static_site/ is uploaded)
 *
 * Optional Environment Variables / Bindings:
 *   - TMDB_READ_ACCESS_TOKEN (strongly recommended for reliable TMDB API lookups)
 *   - TMDB_API_KEY           (alternative to TMDB_READ_ACCESS_TOKEN)
 *   - SEO_KV                 (optional KV Namespace binding for persistent edge cache)
 */

const DEFAULT_SITE_URL = 'https://i-cinema.live';
const DEFAULT_SITE_NAME = 'I CINEMA';
const DEFAULT_OG_IMAGE_PATH = '/images/showcase_i_cinema_1797924212475.jpg';

const TMDB_API_BASE = 'https://api.themoviedb.org/3';
const TMDB_WEB_BASE = 'https://www.themoviedb.org';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280';

const POSITIVE_TTL_SEC = 48 * 60 * 60; // 48 hours
const NEGATIVE_TTL_SEC = 15 * 60; // 15 minutes
const SITEMAP_PAGE_SIZE = 50000;

const ROBOTS_INDEX_DIRECTIVE =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const ROBOTS_NOINDEX_DIRECTIVE = 'noindex, nofollow';

const HOME_TITLE = 'I CINEMA & I CHAT — تجربة السينما العائلية والدردشة المؤقتة';
const HOME_DESCRIPTION =
  'منظومة متكاملة تجمع بين مكتبة I CINEMA العائلية للأفلام والمسلسلات وتطبيق I CHAT للدردشة السرية بالرسائل المؤقتة.';

const APP_TITLE = 'I CINEMA | تحميل التطبيق المباشر — Watch Movies & Series';
const APP_DESCRIPTION =
  'شاهد أحدث الأفلام والمسلسلات بجودة سينمائية فائقة على تطبيق السينما (I CINEMA). حمّل التطبيق الآن مباشرة.';

const NOT_FOUND_TITLE = 'I CINEMA | العمل غير موجود';
const NOT_FOUND_DESCRIPTION =
  'لم يتم العثور على الفيلم أو المسلسل المطلوب. تأكد من صحة الاسم أو الرابط.';

const STATIC_EXT_REGEX =
  /\.(?:css|js|mjs|jpg|jpeg|png|gif|webp|avif|svg|ico|woff|woff2|ttf|eot|json|map|txt|xml)$/i;

/* -------------------- Sanitization & Validation -------------------- */

function normalizeBaseUrl(rawUrl, fallback = DEFAULT_SITE_URL) {
  const candidate = String(rawUrl || '').trim();
  if (candidate && /^https?:\/\/[^\s/]+/i.test(candidate)) {
    return candidate.replace(/\/+$/, '');
  }
  return fallback;
}

function isValidMediaType(value) {
  return value === 'tv' || value === 'movie';
}

function isValidNumericId(value) {
  return typeof value === 'string' && /^\d{1,12}$/.test(value.trim());
}

function escapeHtml(input) {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(input) {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function decodeHtmlEntities(input) {
  return String(input || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)))
    .trim();
}

function safeJsonLd(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
    .replace(/<\/script/gi, '<\\/script');
}

function sanitizeHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  return '';
}

function safeDecodeSlug(rawSlug) {
  if (typeof rawSlug !== 'string') return null;
  try {
    const decoded = decodeURIComponent(rawSlug).trim();
    if (!decoded || decoded.length > 160) return null;
    if (/[\u0000-\u001f\u007f]/.test(decoded)) return null;
    return decoded;
  } catch {
    return null;
  }
}

function slugifyTitle(title) {
  return String(title || '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function buildCleanExcerpt(text, maxLength = 158) {
  const plain = String(text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return HOME_DESCRIPTION;
  if (plain.length <= maxLength) return plain;
  const sliced = plain.slice(0, maxLength - 3).trim();
  const lastSpace = sliced.lastIndexOf(' ');
  if (lastSpace > Math.floor(maxLength * 0.6)) {
    return `${sliced.slice(0, lastSpace).trim()}...`;
  }
  return `${sliced}...`;
}

function buildCanonicalWatchUrl(baseUrl, slug) {
  return `${normalizeBaseUrl(baseUrl)}/watch/${encodeURIComponent(slug)}`;
}

function parseWatchSlug(rawSlug) {
  const decoded = safeDecodeSlug(rawSlug);
  if (!decoded) return { valid: false, query: '' };

  const fullMatch = decoded.match(/^(movie|tv)-(.+)-((?:19|20)\d{2})$/i);
  if (fullMatch) {
    return {
      valid: true,
      type: fullMatch[1].toLowerCase(),
      query: fullMatch[2].replace(/[-_]+/g, ' ').trim(),
      year: fullMatch[3],
    };
  }

  const typeMatch = decoded.match(/^(movie|tv)-(.+)$/i);
  if (typeMatch) {
    return {
      valid: true,
      type: typeMatch[1].toLowerCase(),
      query: typeMatch[2].replace(/[-_]+/g, ' ').trim(),
    };
  }

  const normalized = decoded.replace(/[-_]+/g, ' ').trim();
  return { valid: Boolean(normalized), query: normalized };
}

/* -------------------- SEO HTML & XML Builders -------------------- */

function buildWorkHeadHtml(work, baseUrl) {
  const safeBase = normalizeBaseUrl(baseUrl);
  const canonicalUrl = buildCanonicalWatchUrl(safeBase, work.slug);
  const typeEnglish = work.type === 'tv' ? 'Series' : 'Movie';
  const typeArabic = work.type === 'tv' ? 'مسلسل' : 'فيلم';
  const pageTitle = `${DEFAULT_SITE_NAME} | ${typeEnglish} - ${work.title} Watch - شاهد`;
  const description = buildCleanExcerpt(work.story, 158);
  const ogType = work.type === 'tv' ? 'video.tv_show' : 'video.movie';

  const backdropUrl = sanitizeHttpUrl(work.backdrop);
  const posterUrl = sanitizeHttpUrl(work.poster);
  const ogImage = backdropUrl || posterUrl || `${safeBase}${DEFAULT_OG_IMAGE_PATH}`;
  const hasWideBackdrop = Boolean(backdropUrl);

  const numericRating = Number(work.rating);
  const hasRealAggregateRating =
    Number.isFinite(numericRating) &&
    numericRating > 0 &&
    numericRating <= 10 &&
    typeof work.voteCount === 'number' &&
    Number.isFinite(work.voteCount) &&
    work.voteCount > 0;

  const primarySchema = {
    '@context': 'https://schema.org',
    '@type': work.type === 'tv' ? 'TVSeries' : 'Movie',
    name: work.title,
    description,
    url: canonicalUrl,
    inLanguage: 'ar',
    ...(work.englishTitle ? { alternateName: work.englishTitle } : {}),
    ...(ogImage ? { image: ogImage } : {}),
    ...(Array.isArray(work.genres) && work.genres.length > 0 ? { genre: work.genres } : {}),
    ...(work.year
      ? work.type === 'tv'
        ? { startDate: work.year }
        : { datePublished: work.year }
      : {}),
    ...(work.type === 'tv' && work.seasonsCount > 0
      ? { numberOfSeasons: work.seasonsCount }
      : {}),
    ...(work.type === 'tv' && work.episodesCount > 0
      ? { numberOfEpisodes: work.episodesCount }
      : {}),
    ...(hasRealAggregateRating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(numericRating.toFixed(1)),
            bestRating: 10,
            worstRating: 1,
            ratingCount: Math.round(work.voteCount),
          },
        }
      : {}),
    ...(Array.isArray(work.cast) && work.cast.length > 0
      ? {
          actor: work.cast.slice(0, 8).map((p) => ({
            '@type': 'Person',
            name: p.name,
          })),
        }
      : {}),
    potentialAction: {
      '@type': 'WatchAction',
      target: canonicalUrl,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${safeBase}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: typeArabic === 'مسلسل' ? 'المسلسلات' : 'الأفلام',
        item: `${safeBase}/#showcase`,
      },
      { '@type': 'ListItem', position: 3, name: work.title, item: canonicalUrl },
    ],
  };

  return [
    `<title>${escapeHtml(pageTitle)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${ROBOTS_INDEX_DIRECTIVE}" />`,
    `<meta name="googlebot" content="${ROBOTS_INDEX_DIRECTIVE}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(DEFAULT_SITE_NAME)}" />`,
    '<meta property="og:locale" content="ar_AR" />',
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`,
    `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(work.title)}" />`,
    ...(hasWideBackdrop
      ? [
          '<meta property="og:image:width" content="1280" />',
          '<meta property="og:image:height" content="720" />',
        ]
      : []),
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
    `<script type="application/ld+json">${safeJsonLd(primarySchema)}</script>`,
    `<script type="application/ld+json">${safeJsonLd(breadcrumbSchema)}</script>`,
  ].join('\n    ');
}

function buildWorkBodyHtml(work, baseUrl) {
  const safeBase = normalizeBaseUrl(baseUrl);
  const typeArabic = work.type === 'tv' ? 'مسلسل' : 'فيلم';
  const posterUrl = sanitizeHttpUrl(work.poster) || sanitizeHttpUrl(work.backdrop);
  const metaParts = [typeArabic];
  if (work.year) metaParts.push(work.year);
  if (Array.isArray(work.genres) && work.genres.length > 0) {
    metaParts.push(work.genres.slice(0, 3).join('، '));
  }
  if (work.seasonsCount) metaParts.push(`${work.seasonsCount} موسم`);
  if (work.episodesCount) metaParts.push(`${work.episodesCount} حلقة`);

  const castHtml =
    Array.isArray(work.cast) && work.cast.length > 0
      ? `<section aria-label="أبرز الممثلين"><h2>أبرز الممثلين</h2><ul>${work.cast
          .slice(0, 8)
          .map(
            (p) =>
              `<li>${escapeHtml(p.name)}${p.character ? ` (${escapeHtml(p.character)})` : ''}</li>`,
          )
          .join('')}</ul></section>`
      : '';

  const relatedHtml =
    Array.isArray(work.related) && work.related.length > 0
      ? `<nav aria-label="أعمال مشابهة"><h2>أعمال مشابهة</h2><ul>${work.related
          .slice(0, 8)
          .map(
            (item) =>
              `<li><a href="/watch/${encodeURIComponent(item.slug)}">${escapeHtml(item.title)}</a></li>`,
          )
          .join('')}</ul></nav>`
      : '';

  return `<main dir="rtl" lang="ar" style="max-width:960px;margin:0 auto;padding:24px;font-family:Almarai,sans-serif;color:#fff;background:#020F17;">
  <nav aria-label="مسار التنقل"><a href="${escapeHtml(safeBase)}/" style="color:#FACC15;">الرئيسية</a> / <span>${escapeHtml(work.title)}</span></nav>
  <article>
    <p>${escapeHtml(metaParts.join(' · '))}</p>
    <h1>${escapeHtml(work.title)}</h1>
    ${work.englishTitle ? `<p dir="ltr">${escapeHtml(work.englishTitle)}</p>` : ''}
    ${posterUrl ? `<img src="${escapeHtml(posterUrl)}" alt="${escapeHtml(work.title)}" width="320" />` : ''}
    <h2>قصة العمل</h2>
    <p>${escapeHtml(work.story)}</p>
    <p><a href="/app" style="color:#FACC15;">تحميل تطبيق I CINEMA للمشاهدة</a></p>
    ${castHtml}
    ${relatedHtml}
  </article>
</main>`;
}

function buildHomeHeadHtml(baseUrl) {
  const safeBase = normalizeBaseUrl(baseUrl);
  const canonicalUrl = `${safeBase}/`;
  const ogImage = `${safeBase}${DEFAULT_OG_IMAGE_PATH}`;
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: DEFAULT_SITE_NAME,
    url: canonicalUrl,
    inLanguage: 'ar',
    description: HOME_DESCRIPTION,
  };
  return [
    `<title>${escapeHtml(HOME_TITLE)}</title>`,
    `<meta name="description" content="${escapeHtml(HOME_DESCRIPTION)}" />`,
    `<meta name="robots" content="${ROBOTS_INDEX_DIRECTIVE}" />`,
    `<meta name="googlebot" content="${ROBOTS_INDEX_DIRECTIVE}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(DEFAULT_SITE_NAME)}" />`,
    '<meta property="og:locale" content="ar_AR" />',
    '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${escapeHtml(HOME_TITLE)}" />`,
    `<meta property="og:description" content="${escapeHtml(HOME_DESCRIPTION)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(HOME_TITLE)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(HOME_DESCRIPTION)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
    `<script type="application/ld+json">${safeJsonLd(websiteSchema)}</script>`,
  ].join('\n    ');
}

function buildHomeBodyHtml() {
  return `<main dir="rtl" lang="ar" style="max-width:960px;margin:0 auto;padding:32px;font-family:Almarai,sans-serif;color:#fff;background:#020F17;">
  <h1>ترفيه سينمائي شامل لكل الفئات، وتعارف عفوي برسائل مؤقتة</h1>
  <p>${escapeHtml(HOME_DESCRIPTION)}</p>
  <p><a href="/app" style="color:#FACC15;">تحميل تطبيق I CINEMA</a></p>
</main>`;
}

function buildAppHeadHtml(baseUrl) {
  const safeBase = normalizeBaseUrl(baseUrl);
  const canonicalUrl = `${safeBase}/app`;
  const ogImage = `${safeBase}${DEFAULT_OG_IMAGE_PATH}`;
  return [
    `<title>${escapeHtml(APP_TITLE)}</title>`,
    `<meta name="description" content="${escapeHtml(APP_DESCRIPTION)}" />`,
    `<meta name="robots" content="${ROBOTS_INDEX_DIRECTIVE}" />`,
    `<meta name="googlebot" content="${ROBOTS_INDEX_DIRECTIVE}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(DEFAULT_SITE_NAME)}" />`,
    '<meta property="og:locale" content="ar_AR" />',
    '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${escapeHtml(APP_TITLE)}" />`,
    `<meta property="og:description" content="${escapeHtml(APP_DESCRIPTION)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHtml(APP_TITLE)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(APP_DESCRIPTION)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
  ].join('\n    ');
}

function buildAppBodyHtml() {
  return `<main dir="rtl" lang="ar" style="max-width:720px;margin:0 auto;padding:32px;font-family:Almarai,sans-serif;color:#fff;background:#020F17;">
  <h1>تحميل تطبيق I CINEMA</h1>
  <p>${escapeHtml(APP_DESCRIPTION)}</p>
  <p><a href="/" style="color:#FACC15;">العودة إلى الرئيسية</a></p>
</main>`;
}

function buildNotFoundHeadHtml() {
  return [
    `<title>${escapeHtml(NOT_FOUND_TITLE)}</title>`,
    `<meta name="description" content="${escapeHtml(NOT_FOUND_DESCRIPTION)}" />`,
    `<meta name="robots" content="${ROBOTS_NOINDEX_DIRECTIVE}" />`,
    `<meta name="googlebot" content="${ROBOTS_NOINDEX_DIRECTIVE}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${escapeHtml(NOT_FOUND_TITLE)}" />`,
    `<meta property="og:description" content="${escapeHtml(NOT_FOUND_DESCRIPTION)}" />`,
    '<meta name="twitter:card" content="summary" />',
  ].join('\n    ');
}

function buildNotFoundBodyHtml() {
  return `<main dir="rtl" lang="ar" style="max-width:720px;margin:0 auto;padding:32px;font-family:Almarai,sans-serif;color:#fff;background:#020F17;">
  <h1>العمل غير موجود</h1>
  <p>${escapeHtml(NOT_FOUND_DESCRIPTION)}</p>
  <p><a href="/" style="color:#FACC15;">العودة إلى الرئيسية</a></p>
</main>`;
}

function buildRobotsTxt(baseUrl) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${normalizeBaseUrl(baseUrl)}/sitemap.xml\n`;
}

function buildSitemapXml(entries) {
  const body = entries
    .map((entry) => {
      const imageXml =
        entry.image && sanitizeHttpUrl(entry.image.loc)
          ? `\n    <image:image>\n      <image:loc>${escapeXml(entry.image.loc)}</image:loc>\n      <image:title>${escapeXml(entry.image.title)}</image:title>\n    </image:image>`
          : '';
      const freqXml = entry.changefreq ? `\n    <changefreq>${escapeXml(entry.changefreq)}</changefreq>` : '';
      const prioXml = entry.priority ? `\n    <priority>${escapeXml(entry.priority)}</priority>` : '';
      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>${freqXml}${prioXml}${imageXml}\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;
}

function buildSitemapIndexXml(baseUrl, pageCount, lastmod) {
  const safeBase = normalizeBaseUrl(baseUrl);
  const items = Array.from({ length: pageCount }, (_, i) => {
    const loc = `${safeBase}/sitemap/${i + 1}.xml`;
    return `  <sitemap>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n  </sitemap>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
}

function injectSeoIntoHtml(templateHtml, headHtml, bodyHtml) {
  let output = templateHtml;
  if (output.includes('<!--SEO_HEAD-->')) {
    output = output.replace('<!--SEO_HEAD-->', () => headHtml);
  } else {
    output = output.replace('</head>', () => `    ${headHtml}\n  </head>`);
  }
  if (output.includes('<!--SEO_BODY-->')) {
    output = output.replace('<!--SEO_BODY-->', () => bodyHtml);
  }
  return output;
}

/* -------------------- Edge Cache Helpers -------------------- */

async function readCacheJson(env, cacheKey) {
  if (env.SEO_KV && typeof env.SEO_KV.get === 'function') {
    try {
      const raw = await env.SEO_KV.get(cacheKey);
      if (raw) return { hit: true, value: JSON.parse(raw) };
    } catch {
      // Fallback to Cache API
    }
  }
  const edgeCache = globalThis.caches && globalThis.caches.default;
  if (edgeCache) {
    try {
      const res = await edgeCache.match(`https://cache.internal/${encodeURIComponent(cacheKey)}`);
      if (res) return { hit: true, value: await res.json() };
    } catch {
      // Ignore cache error
    }
  }
  return { hit: false };
}

function writeCacheJson(env, ctx, cacheKey, value, ttlSec) {
  const serialized = JSON.stringify(value);
  if (env.SEO_KV && typeof env.SEO_KV.put === 'function') {
    ctx.waitUntil(
      env.SEO_KV.put(cacheKey, serialized, { expirationTtl: ttlSec }).catch(() => undefined),
    );
  }
  const edgeCache = globalThis.caches && globalThis.caches.default;
  if (edgeCache) {
    const res = new Response(serialized, {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': `public, max-age=${ttlSec}`,
      },
    });
    ctx.waitUntil(
      edgeCache
        .put(`https://cache.internal/${encodeURIComponent(cacheKey)}`, res)
        .catch(() => undefined),
    );
  }
}

/* -------------------- TMDB Dynamic Lookup -------------------- */

function getTmdbCreds(env) {
  return {
    bearer: String(env.TMDB_READ_ACCESS_TOKEN || '').trim(),
    apiKey: String(env.TMDB_API_KEY || '').trim(),
  };
}

function extractMetaContents(html, prop) {
  const escaped = prop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']*)["']`,
    'gi',
  );
  const values = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    if (match[1]) values.push(decodeHtmlEntities(match[1]));
  }
  return values;
}

async function fetchFromTmdbApi(env, type, id) {
  const { bearer, apiKey } = getTmdbCreds(env);
  if (!bearer && !apiKey) return null;

  const headers = { Accept: 'application/json' };
  if (bearer) headers.Authorization = `Bearer ${bearer}`;

  const buildUrl = (lang, extras = false) => {
    const u = new URL(`${TMDB_API_BASE}/${type}/${id}`);
    u.searchParams.set('language', lang);
    if (extras) u.searchParams.set('append_to_response', 'credits,recommendations');
    if (!bearer && apiKey) u.searchParams.set('api_key', apiKey);
    return u.toString();
  };

  const resAr = await fetch(buildUrl('ar-SA', true), {
    headers,
    signal: AbortSignal.timeout(7000),
  });
  if (!resAr.ok) return null;

  const dataAr = await resAr.json();
  let story = typeof dataAr.overview === 'string' ? dataAr.overview.trim() : '';
  let title =
    (type === 'tv' ? dataAr.name : dataAr.title) ||
    (type === 'tv' ? dataAr.original_name : dataAr.original_title) ||
    '';
  const englishTitle =
    (type === 'tv' ? dataAr.original_name : dataAr.original_title) || undefined;

  if (!story || !title) {
    try {
      const resEn = await fetch(buildUrl('en-US', false), {
        headers,
        signal: AbortSignal.timeout(5000),
      });
      if (resEn.ok) {
        const dataEn = await resEn.json();
        if (!story && typeof dataEn.overview === 'string') story = dataEn.overview.trim();
        if (!title) title = (type === 'tv' ? dataEn.name : dataEn.title) || title;
      }
    } catch {
      // Ignore secondary fallback
    }
  }
  if (!title) return null;

  const rawDate = (type === 'tv' ? dataAr.first_air_date : dataAr.release_date) || '';
  const year = typeof rawDate === 'string' && rawDate.length >= 4 ? rawDate.slice(0, 4) : '';
  const voteAvg = typeof dataAr.vote_average === 'number' ? dataAr.vote_average : 0;
  const voteCount =
    typeof dataAr.vote_count === 'number' && dataAr.vote_count > 0
      ? Math.round(dataAr.vote_count)
      : undefined;
  const rating = voteAvg > 0 ? voteAvg.toFixed(1) : '—';
  const genres = Array.isArray(dataAr.genres)
    ? dataAr.genres.map((g) => g && g.name).filter((n) => typeof n === 'string' && n.length > 0)
    : [];
  const poster =
    typeof dataAr.poster_path === 'string' && dataAr.poster_path
      ? `${TMDB_IMAGE_BASE}${dataAr.poster_path}`
      : undefined;
  const backdrop =
    typeof dataAr.backdrop_path === 'string' && dataAr.backdrop_path
      ? `${TMDB_BACKDROP_BASE}${dataAr.backdrop_path}`
      : undefined;
  const seasonsCount =
    type === 'tv' && typeof dataAr.number_of_seasons === 'number'
      ? dataAr.number_of_seasons
      : undefined;
  const episodesCount =
    type === 'tv' && typeof dataAr.number_of_episodes === 'number'
      ? dataAr.number_of_episodes
      : undefined;

  const cast = (Array.isArray(dataAr.credits?.cast) ? dataAr.credits.cast.slice(0, 8) : [])
    .map((p) => ({
      name: typeof p?.name === 'string' ? p.name.trim() : '',
      character: typeof p?.character === 'string' ? p.character.trim() : undefined,
      photo:
        typeof p?.profile_path === 'string' && p.profile_path
          ? `https://image.tmdb.org/t/p/w185${p.profile_path}`
          : undefined,
    }))
    .filter((m) => Boolean(m.name));

  const related = [];
  for (const item of Array.isArray(dataAr.recommendations?.results)
    ? dataAr.recommendations.results.slice(0, 8)
    : []) {
    const recType = isValidMediaType(item?.media_type) ? item.media_type : type;
    const recId = typeof item?.id === 'number' ? String(item.id) : '';
    const recTitle = String(
      (recType === 'tv' ? item?.name : item?.title) ||
        item?.original_name ||
        item?.original_title ||
        '',
    ).trim();
    if (!isValidNumericId(recId) || !recTitle) continue;
    const recDate = String((recType === 'tv' ? item?.first_air_date : item?.release_date) || '');
    const recYear = recDate.length >= 4 ? recDate.slice(0, 4) : '';
    related.push({
      id: recId,
      type: recType,
      title: recTitle,
      slug: slugifyTitle(recTitle) || `${recType}-${recId}`,
      year: recYear || undefined,
      poster:
        typeof item?.poster_path === 'string' && item.poster_path
          ? `${TMDB_IMAGE_BASE}${item.poster_path}`
          : undefined,
    });
  }

  return {
    id,
    type,
    title,
    slug: slugifyTitle(title) || `${type}-${id}`,
    englishTitle: englishTitle && englishTitle !== title ? englishTitle : undefined,
    story:
      story ||
      'القصة الكاملة وتفاصيل الحلقات أو المشاهدة متوفرة مباشرة داخل تطبيق I CINEMA.',
    rating,
    voteCount,
    year,
    genres,
    poster,
    backdrop,
    seasonsCount,
    episodesCount,
    cast: cast.length > 0 ? cast : undefined,
    related: related.length > 0 ? related : undefined,
    source: 'tmdb-api',
  };
}

async function fetchFromTmdbWeb(type, id) {
  const fetchPage = async (lang) => {
    const safeUrl = `${TMDB_WEB_BASE}/${type}/${id}?language=${encodeURIComponent(lang)}`;
    try {
      const res = await fetch(safeUrl, {
        headers: {
          'User-Agent': 'curl/8.5.0',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        },
        signal: AbortSignal.timeout(7000),
      });
      if (!res.ok) return null;
      const html = await res.text();
      if (!html.includes('<meta property="og:')) return null;
      return html;
    } catch {
      return null;
    }
  };

  const htmlAr = await fetchPage('ar');
  if (!htmlAr) return null;

  const titles = extractMetaContents(htmlAr, 'og:title');
  const descriptions = extractMetaContents(htmlAr, 'og:description');
  const images = extractMetaContents(htmlAr, 'og:image');
  let title = titles[0] || '';
  let story = descriptions[0] || '';

  if (
    !story ||
    story.startsWith('The Movie Database') ||
    story.includes('popular movies and TV shows')
  ) {
    const htmlEn = await fetchPage('en-US');
    if (htmlEn) {
      const enDesc = extractMetaContents(htmlEn, 'og:description');
      const enTitle = extractMetaContents(htmlEn, 'og:title');
      if (enDesc[0]) story = enDesc[0];
      if (!title && enTitle[0]) title = enTitle[0];
    }
  }
  if (!title) return null;

  const yearMatch = htmlAr.match(/class="tag release_date">\s*\((\d{4})\)\s*<\/span>/i);
  const year = yearMatch ? yearMatch[1] : '';
  const scoreMatch = htmlAr.match(/class="user_score_chart"[^>]*data-percent="(\d+(?:\.\d+)?)"/i);
  const scorePercent = scoreMatch ? Number(scoreMatch[1]) : 0;
  const rating = scorePercent > 0 ? (scorePercent / 10).toFixed(1) : '—';

  const voteMatch =
    htmlAr.match(/"(?:ratingCount|vote_count)"\s*:\s*(\d+)/i) ||
    htmlAr.match(/data-vote-count="(\d+)"/i);
  const parsedVotes = voteMatch ? Number(voteMatch[1]) : 0;
  const voteCount = Number.isFinite(parsedVotes) && parsedVotes > 0 ? Math.round(parsedVotes) : undefined;

  const genres = [];
  const genresBlock = htmlAr.match(/<span class="genres">([\s\S]*?)<\/span>/i);
  if (genresBlock && genresBlock[1]) {
    const linkRegex = /<a[^>]*>([^<]+)<\/a>/gi;
    let gMatch;
    while ((gMatch = linkRegex.exec(genresBlock[1])) !== null) {
      if (gMatch[1]) genres.push(decodeHtmlEntities(gMatch[1]));
    }
  }

  const poster = images.find((img) => img.includes('/t/p/w500/')) || images[0];
  const rawBackdrop = images.find((img) => img.includes('/t/p/w780/')) || images[1];
  const backdrop = rawBackdrop ? rawBackdrop.replace('/t/p/w780/', '/t/p/w1280/') : undefined;

  let seasonsCount;
  let episodesCount;
  if (type === 'tv') {
    const seasons = Array.from(
      new Set([...htmlAr.matchAll(/\/season\/(\d+)/g)].map((m) => Number(m[1]))),
    ).filter((n) => n > 0);
    if (seasons.length > 0) seasonsCount = Math.max(...seasons);
    const epMatch = htmlAr.match(/(\d+)\s*(?:حلقة|حلقات|Episodes|Episode)/i);
    if (epMatch && epMatch[1]) {
      const parsedEp = Number(epMatch[1]);
      if (parsedEp > 0 && parsedEp < 5000) episodesCount = parsedEp;
    }
  }

  const castMatches = [
    ...htmlAr.matchAll(
      /<li class="card">[\s\S]*?(?:<img[^>]*src="([^"]+)"[\s\S]*?)?<p><a[^>]*>([^<]+)<\/a><\/p>(?:[\s\S]*?<p class="character">([^<]*)<\/p>)?/g,
    ),
  ];
  const cast = castMatches
    .slice(0, 8)
    .map((m) => ({
      name: decodeHtmlEntities(m[2] || ''),
      character: m[3] ? decodeHtmlEntities(m[3].replace(/\s+/g, ' ')) : undefined,
      photo: m[1] && m[1].startsWith('https://') ? m[1] : undefined,
    }))
    .filter((m) => Boolean(m.name));

  return {
    id,
    type,
    title,
    slug: slugifyTitle(title) || `${type}-${id}`,
    story:
      story ||
      'القصة الكاملة وتفاصيل المشاهدة متوفرة مباشرة داخل تطبيق I CINEMA.',
    rating,
    voteCount,
    year,
    genres,
    poster,
    backdrop,
    seasonsCount,
    episodesCount,
    cast: cast.length > 0 ? cast : undefined,
    source: 'tmdb-web',
  };
}

async function searchTmdbByQuery(env, params) {
  const cleanQuery = String(params.query || '').trim().slice(0, 120);
  if (!cleanQuery) return null;

  const { bearer, apiKey } = getTmdbCreds(env);
  if (bearer || apiKey) {
    const runApi = async (lang) => {
      try {
        const endpoint = params.type ? `/search/${params.type}` : '/search/multi';
        const url = new URL(`${TMDB_API_BASE}${endpoint}`);
        url.searchParams.set('query', cleanQuery);
        url.searchParams.set('language', lang);
        if (params.year && params.type === 'movie') url.searchParams.set('year', params.year);
        else if (params.year && params.type === 'tv') {
          url.searchParams.set('first_air_date_year', params.year);
        }
        if (!bearer && apiKey) url.searchParams.set('api_key', apiKey);
        const headers = { Accept: 'application/json' };
        if (bearer) headers.Authorization = `Bearer ${bearer}`;
        const res = await fetch(url.toString(), {
          headers,
          signal: AbortSignal.timeout(7000),
        });
        if (!res.ok) return null;
        const data = await res.json();
        const candidates = (data.results || []).filter((item) => {
          const itemType = params.type || item.media_type;
          return isValidMediaType(itemType) && typeof item.id === 'number';
        });
        if (candidates.length === 0) return null;
        const yearFiltered = params.year
          ? candidates.filter((item) =>
              String(item.release_date || item.first_air_date || '').startsWith(params.year),
            )
          : candidates;
        const pool = yearFiltered.length > 0 ? yearFiltered : candidates;
        const lower = cleanQuery.toLowerCase();
        const exact = pool.find((item) => {
          const t = String(item.title || item.name || '').trim().toLowerCase();
          const ot = String(item.original_title || item.original_name || '').trim().toLowerCase();
          return t === lower || ot === lower;
        });
        const winner = exact || pool[0];
        return { type: params.type || winner.media_type, id: String(winner.id) };
      } catch {
        return null;
      }
    };
    const arHit = await runApi('ar-SA');
    if (arHit) return arHit;
    const enHit = await runApi('en-US');
    if (enHit) return enHit;
  }

  const runWeb = async (lang) => {
    try {
      const section = params.type ? `/search/${params.type}` : '/search';
      const term = params.year ? `${cleanQuery} ${params.year}` : cleanQuery;
      const webUrl = `${TMDB_WEB_BASE}${section}?query=${encodeURIComponent(term)}&language=${encodeURIComponent(lang)}`;
      const res = await fetch(webUrl, {
        headers: {
          'User-Agent': 'curl/8.5.0',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        },
        signal: AbortSignal.timeout(7000),
      });
      if (!res.ok) return null;
      const html = await res.text();
      const matches = [...html.matchAll(/href="\/(tv|movie)\/(\d+)/g)];
      const filtered = matches
        .map((m) => ({ type: m[1], id: m[2] }))
        .filter((item) => !params.type || item.type === params.type);
      return filtered[0] || null;
    } catch {
      return null;
    }
  };
  const webAr = await runWeb('ar');
  if (webAr) return webAr;
  return runWeb('en-US');
}

async function resolveWorkDetails(env, ctx, params) {
  let type = params.type;
  let id = String(params.id || '').trim();

  if (!isValidNumericId(id)) {
    if (!params.query) return null;
    const searchKey = `search:${params.type || 'any'}:${params.year || 'any'}:${params.query.trim().toLowerCase()}`;
    const cachedSearch = await readCacheJson(env, searchKey);
    if (cachedSearch.hit) return cachedSearch.value.work;

    const hit = await searchTmdbByQuery(env, params);
    if (!hit) {
      writeCacheJson(env, ctx, searchKey, { work: null }, NEGATIVE_TTL_SEC);
      return null;
    }
    type = hit.type;
    id = hit.id;
  }

  const finalType = type === 'tv' ? 'tv' : 'movie';
  if (!isValidNumericId(id)) return null;

  const workKey = `work:${finalType}:${id}`;
  const cachedWork = await readCacheJson(env, workKey);
  if (cachedWork.hit) return cachedWork.value.work;

  const fromApi = await fetchFromTmdbApi(env, finalType, id);
  const work = fromApi || (await fetchFromTmdbWeb(finalType, id));

  if (!work) {
    writeCacheJson(env, ctx, workKey, { work: null }, NEGATIVE_TTL_SEC);
    return null;
  }

  writeCacheJson(env, ctx, workKey, { work }, POSITIVE_TTL_SEC);
  if (params.query) {
    const searchKey = `search:${params.type || 'any'}:${params.year || 'any'}:${params.query.trim().toLowerCase()}`;
    writeCacheJson(env, ctx, searchKey, { work }, POSITIVE_TTL_SEC);
  }
  return work;
}

async function buildDynamicSitemapEntries(env) {
  const baseUrl = normalizeBaseUrl(env.SITE_URL);
  const today = new Date().toISOString().split('T')[0];
  const entries = [
    { loc: `${baseUrl}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
    { loc: `${baseUrl}/app`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
  ];

  const seen = new Set();
  const { bearer, apiKey } = getTmdbCreds(env);
  if (bearer || apiKey) {
    const endpoints = [
      '/trending/all/week?language=ar-SA',
      '/discover/tv?language=ar-SA&with_original_language=ar&sort_by=popularity.desc',
      '/discover/movie?language=ar-SA&with_original_language=ar&sort_by=popularity.desc',
    ];
    const headers = { Accept: 'application/json' };
    if (bearer) headers.Authorization = `Bearer ${bearer}`;

    await Promise.allSettled(
      endpoints.map(async (ep) => {
        const url = new URL(`${TMDB_API_BASE}${ep}`);
        if (!bearer && apiKey) url.searchParams.set('api_key', apiKey);
        const res = await fetch(url.toString(), {
          headers,
          signal: AbortSignal.timeout(7000),
        });
        if (!res.ok) return;
        const data = await res.json();
        for (const item of (data.results || []).slice(0, 15)) {
          const itemType = ep.includes('/discover/tv')
            ? 'tv'
            : ep.includes('/discover/movie')
              ? 'movie'
              : item.media_type;
          const title = String(
            (itemType === 'tv' ? item.name : item.title) ||
              item.original_name ||
              item.original_title ||
              '',
          ).trim();
          if (!isValidMediaType(itemType) || typeof item.id !== 'number' || !title) continue;
          const key = `${itemType}:${item.id}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const image = item.backdrop_path
            ? `${TMDB_BACKDROP_BASE}${item.backdrop_path}`
            : item.poster_path
              ? `${TMDB_IMAGE_BASE}${item.poster_path}`
              : undefined;
          const slug = slugifyTitle(title) || `${itemType}-${item.id}`;
          entries.push({
            loc: buildCanonicalWatchUrl(baseUrl, slug),
            lastmod: today,
            changefreq: 'daily',
            priority: '0.9',
            ...(image ? { image: { loc: image, title } } : {}),
          });
        }
      }),
    );
  }
  return entries;
}

/* -------------------- Pages Origin Fetching -------------------- */

function getPagesOrigin(env, requestUrl) {
  const raw = String(env.PAGES_ORIGIN || '').trim();
  if (!raw || !/^https?:\/\/[^\s/]+/i.test(raw)) {
    return { error: 'Missing env.PAGES_ORIGIN (set it to your Cloudflare Pages URL, e.g. https://your-project.pages.dev).' };
  }
  const clean = raw.replace(/\/+$/, '');
  const originHost = new URL(clean).hostname.toLowerCase();
  const reqHost = requestUrl.hostname.toLowerCase();
  if (originHost === reqHost) {
    return { error: 'env.PAGES_ORIGIN must NOT point to the same domain as the Worker (infinite loop prevented).' };
  }
  return { origin: clean };
}

async function fetchIndexTemplate(pagesOrigin) {
  const res = await fetch(`${pagesOrigin}/`, {
    method: 'GET',
    redirect: 'follow',
    headers: { Accept: 'text/html' },
    cf: { cacheTtl: 120, cacheEverything: true },
  });
  if (!res.ok) {
    throw new Error(`PAGES_ORIGIN returned ${res.status}`);
  }
  return res.text();
}

async function proxyStaticAsset(request, pagesOrigin, pathname) {
  const targetUrl = `${pagesOrigin}${pathname}`;
  const upstream = await fetch(targetUrl, {
    method: request.method === 'HEAD' ? 'HEAD' : 'GET',
    redirect: 'follow',
    cf: { cacheTtl: 3600, cacheEverything: true },
  });
  const headers = new Headers(upstream.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (upstream.ok) {
    headers.set('Cache-Control', 'public, max-age=86400');
  }
  return new Response(request.method === 'HEAD' ? null : upstream.body, {
    status: upstream.status,
    headers,
  });
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': status === 200 ? 'public, max-age=300, s-maxage=3600' : 'no-store',
    },
  });
}

async function renderSsrPage(request, pagesOrigin, statusCode, headHtml, bodyHtml) {
  const templateHtml = await fetchIndexTemplate(pagesOrigin);
  const html = injectSeoIntoHtml(templateHtml, headHtml, bodyHtml);
  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'X-Robots-Tag': statusCode === 200 ? ROBOTS_INDEX_DIRECTIVE : ROBOTS_NOINDEX_DIRECTIVE,
    'Cache-Control':
      statusCode === 200 ? 'public, max-age=300, s-maxage=3600' : 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  if (request.method === 'HEAD') {
    return new Response(null, { status: statusCode, headers });
  }
  return new Response(html, { status: statusCode, headers });
}

/* -------------------- Worker Entrypoint -------------------- */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const baseUrl = normalizeBaseUrl(env.SITE_URL);
    const cleanPath = url.pathname.replace(/\/+$/, '') || '/';

    // 1) /robots.txt
    if (cleanPath === '/robots.txt') {
      const headers = {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      };
      if (method === 'HEAD') return new Response(null, { status: 200, headers });
      return new Response(buildRobotsTxt(baseUrl), { status: 200, headers });
    }

    // 2) /sitemap.xml and /sitemap/:page.xml
    if (cleanPath === '/sitemap.xml') {
      const entries = await buildDynamicSitemapEntries(env);
      const headers = {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      };
      if (method === 'HEAD') return new Response(null, { status: 200, headers });
      if (entries.length > SITEMAP_PAGE_SIZE) {
        const pageCount = Math.ceil(entries.length / SITEMAP_PAGE_SIZE);
        const today = new Date().toISOString().split('T')[0];
        return new Response(buildSitemapIndexXml(baseUrl, pageCount, today), {
          status: 200,
          headers,
        });
      }
      return new Response(buildSitemapXml(entries), { status: 200, headers });
    }

    const sitemapPageMatch = cleanPath.match(/^\/sitemap\/(\d+)\.xml$/);
    if (sitemapPageMatch) {
      const pageNum = Number(sitemapPageMatch[1]);
      const entries = await buildDynamicSitemapEntries(env);
      const start = (pageNum - 1) * SITEMAP_PAGE_SIZE;
      const slice = pageNum >= 1 ? entries.slice(start, start + SITEMAP_PAGE_SIZE) : [];
      if (slice.length === 0) {
        return new Response('Not Found', {
          status: 404,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
      const headers = {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      };
      if (method === 'HEAD') return new Response(null, { status: 200, headers });
      return new Response(buildSitemapXml(slice), { status: 200, headers });
    }

    // 3) /api/work
    if (cleanPath === '/api/work') {
      const rawQuery = (url.searchParams.get('q') || '').trim();
      const rawType = (url.searchParams.get('type') || '').trim().toLowerCase();
      const rawYear = (url.searchParams.get('year') || '').trim();
      const rawId = (url.searchParams.get('id') || '').trim();

      if (rawType && !isValidMediaType(rawType)) {
        return jsonResponse({ error: 'Invalid media type' }, 400);
      }
      const validType = isValidMediaType(rawType) ? rawType : undefined;
      const validYear = /^(?:19|20)\d{2}$/.test(rawYear) ? rawYear : undefined;

      if (rawQuery) {
        if (rawQuery.length > 160) {
          return jsonResponse({ error: 'Search query too long' }, 400);
        }
        try {
          const work = await resolveWorkDetails(env, ctx, {
            query: rawQuery,
            type: validType,
            year: validYear,
          });
          if (!work) return jsonResponse({ error: 'Work not found', notFound: true }, 404);
          return jsonResponse(work, 200);
        } catch {
          return jsonResponse({ error: 'Failed to resolve work by query' }, 502);
        }
      }

      if (!isValidNumericId(rawId)) {
        return jsonResponse({ error: 'Invalid type, id, or query' }, 400);
      }

      try {
        const work = await resolveWorkDetails(env, ctx, {
          type: validType || 'movie',
          id: rawId,
        });
        if (!work) return jsonResponse({ error: 'Work not found', notFound: true }, 404);
        return jsonResponse(work, 200);
      } catch {
        return jsonResponse({ error: 'Failed to fetch work details' }, 502);
      }
    }

    // Verify PAGES_ORIGIN before serving static assets or SSR HTML
    const originCheck = getPagesOrigin(env, url);
    if (originCheck.error) {
      return new Response(originCheck.error, {
        status: 500,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': ROBOTS_NOINDEX_DIRECTIVE,
        },
      });
    }
    const pagesOrigin = originCheck.origin;

    // 4) Static files (style.css, app.js, /images/*, etc.)
    if (
      cleanPath.startsWith('/images/') ||
      cleanPath === '/style.css' ||
      cleanPath === '/app.js' ||
      STATIC_EXT_REGEX.test(cleanPath)
    ) {
      return proxyStaticAsset(request, pagesOrigin, url.pathname);
    }

    // 5) SSR HTML Routes
    try {
      if (cleanPath === '/') {
        return await renderSsrPage(
          request,
          pagesOrigin,
          200,
          buildHomeHeadHtml(baseUrl),
          buildHomeBodyHtml(),
        );
      }

      if (cleanPath === '/app') {
        return await renderSsrPage(
          request,
          pagesOrigin,
          200,
          buildAppHeadHtml(baseUrl),
          buildAppBodyHtml(),
        );
      }

      if (cleanPath.startsWith('/watch/')) {
        const rawSlug = cleanPath.slice('/watch/'.length);
        const parsed = parseWatchSlug(rawSlug);
        if (!parsed.valid) {
          return await renderSsrPage(
            request,
            pagesOrigin,
            404,
            buildNotFoundHeadHtml(),
            buildNotFoundBodyHtml(),
          );
        }
        const work = await resolveWorkDetails(env, ctx, {
          query: parsed.query,
          type: parsed.type,
          year: parsed.year,
        });
        if (!work) {
          return await renderSsrPage(
            request,
            pagesOrigin,
            404,
            buildNotFoundHeadHtml(),
            buildNotFoundBodyHtml(),
          );
        }
        return await renderSsrPage(
          request,
          pagesOrigin,
          200,
          buildWorkHeadHtml(work, baseUrl),
          buildWorkBodyHtml(work, baseUrl),
        );
      }

      if (cleanPath === '/share') {
        const rawId = (url.searchParams.get('id') || '').trim();
        const rawType = (url.searchParams.get('type') || '').trim().toLowerCase();
        if (!isValidNumericId(rawId) || (rawType && !isValidMediaType(rawType))) {
          return await renderSsrPage(
            request,
            pagesOrigin,
            404,
            buildNotFoundHeadHtml(),
            buildNotFoundBodyHtml(),
          );
        }
        const work = await resolveWorkDetails(env, ctx, {
          type: rawType === 'tv' ? 'tv' : 'movie',
          id: rawId,
        });
        if (!work) {
          return await renderSsrPage(
            request,
            pagesOrigin,
            404,
            buildNotFoundHeadHtml(),
            buildNotFoundBodyHtml(),
          );
        }
        return await renderSsrPage(
          request,
          pagesOrigin,
          200,
          buildWorkHeadHtml(work, baseUrl),
          buildWorkBodyHtml(work, baseUrl),
        );
      }

      // Unknown route -> Real HTTP 404 + noindex, nofollow
      return await renderSsrPage(
        request,
        pagesOrigin,
        404,
        buildNotFoundHeadHtml(),
        buildNotFoundBodyHtml(),
      );
    } catch {
      return new Response('Upstream error loading site template', {
        status: 502,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': ROBOTS_NOINDEX_DIRECTIVE,
        },
      });
    }
  },
};
