export type SeoMediaType = 'tv' | 'movie';

export interface SeoCastMember {
  name: string;
  character?: string;
  photo?: string;
}

export interface SeoRelatedWork {
  id: string;
  type: SeoMediaType;
  title: string;
  slug: string;
  poster?: string;
  year?: string;
}

export interface SeoWorkData {
  id: string;
  type: SeoMediaType;
  title: string;
  slug: string;
  englishTitle?: string;
  story: string;
  rating: string;
  voteCount?: number;
  year: string;
  genres: string[];
  poster?: string;
  backdrop?: string;
  seasonsCount?: number;
  episodesCount?: number;
  cast?: SeoCastMember[];
  related?: SeoRelatedWork[];
}

export interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: string;
  image?: {
    loc: string;
    title: string;
  };
}

export const DEFAULT_SITE_URL = 'https://i-cinema.live';
export const DEFAULT_SITE_NAME = 'I CINEMA';
export const DEFAULT_OG_IMAGE_PATH = '/src/assets/images/showcase_i_cinema_1797924212475.jpg';

export const ROBOTS_INDEX_DIRECTIVE =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
export const ROBOTS_NOINDEX_DIRECTIVE = 'noindex, nofollow';

export const HOME_TITLE = 'I CINEMA & I CHAT — تجربة السينما العائلية والدردشة المؤقتة';
export const HOME_DESCRIPTION =
  'منظومة متكاملة تجمع بين مكتبة I CINEMA العائلية للأفلام والمسلسلات وتطبيق I CHAT للدردشة السرية بالرسائل المؤقتة.';

export const APP_TITLE = 'I CINEMA | تحميل التطبيق المباشر — Watch Movies & Series';
export const APP_DESCRIPTION =
  'شاهد أحدث الأفلام والمسلسلات بجودة سينمائية فائقة على تطبيق السينما (I CINEMA). حمّل التطبيق الآن مباشرة.';

export const NOT_FOUND_TITLE = 'I CINEMA | العمل غير موجود';
export const NOT_FOUND_DESCRIPTION =
  'لم يتم العثور على الفيلم أو المسلسل المطلوب. تأكد من صحة الاسم أو الرابط.';

export function normalizeBaseUrl(rawUrl?: string): string {
  const candidate = (rawUrl || '').trim();
  if (candidate && /^https?:\/\/[^\s/]+/i.test(candidate)) {
    return candidate.replace(/\/+$/, '');
  }
  return DEFAULT_SITE_URL;
}

export function isValidMediaType(value: unknown): value is SeoMediaType {
  return value === 'tv' || value === 'movie';
}

export function isValidNumericId(value: unknown): value is string {
  return typeof value === 'string' && /^\d{1,12}$/.test(value.trim());
}

export function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeXml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function safeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
    .replace(/<\/script/gi, '<\\/script');
}

export function sanitizeHttpUrl(rawUrl?: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  return '';
}

export function safeDecodeSlug(rawSlug: string): string | null {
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

export function buildCleanExcerpt(text: string, maxLength = 158): string {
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

export function buildCanonicalWatchUrl(baseUrl: string, slug: string): string {
  return `${normalizeBaseUrl(baseUrl)}/watch/${encodeURIComponent(slug)}`;
}

export function buildWorkPageTitle(work: Pick<SeoWorkData, 'type' | 'title'>): string {
  const typeEnglish = work.type === 'tv' ? 'Series' : 'Movie';
  return `${DEFAULT_SITE_NAME} | ${typeEnglish} - ${work.title} Watch - شاهد`;
}

function getDefaultOgImage(baseUrl: string): string {
  return `${normalizeBaseUrl(baseUrl)}${DEFAULT_OG_IMAGE_PATH}`;
}

export function buildWorkHeadHtml(work: SeoWorkData, baseUrl: string): string {
  const safeBase = normalizeBaseUrl(baseUrl);
  const canonicalUrl = buildCanonicalWatchUrl(safeBase, work.slug);
  const pageTitle = buildWorkPageTitle(work);
  const description = buildCleanExcerpt(work.story, 158);
  const ogType = work.type === 'tv' ? 'video.tv_show' : 'video.movie';
  const typeArabic = work.type === 'tv' ? 'مسلسل' : 'فيلم';

  const backdropUrl = sanitizeHttpUrl(work.backdrop);
  const posterUrl = sanitizeHttpUrl(work.poster);
  const ogImage = backdropUrl || posterUrl || getDefaultOgImage(safeBase);
  const hasWideBackdrop = Boolean(backdropUrl);

  const numericRating = Number(work.rating);
  const hasRealAggregateRating =
    Number.isFinite(numericRating) &&
    numericRating > 0 &&
    numericRating <= 10 &&
    typeof work.voteCount === 'number' &&
    Number.isFinite(work.voteCount) &&
    work.voteCount > 0;

  const primarySchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': work.type === 'tv' ? 'TVSeries' : 'Movie',
    name: work.title,
    description,
    url: canonicalUrl,
    inLanguage: 'ar',
    ...(work.englishTitle ? { alternateName: work.englishTitle } : {}),
    ...(ogImage ? { image: ogImage } : {}),
    ...(work.genres.length > 0 ? { genre: work.genres } : {}),
    ...(work.year
      ? work.type === 'tv'
        ? { startDate: work.year }
        : { datePublished: work.year }
      : {}),
    ...(work.type === 'tv' && work.seasonsCount && work.seasonsCount > 0
      ? { numberOfSeasons: work.seasonsCount }
      : {}),
    ...(work.type === 'tv' && work.episodesCount && work.episodesCount > 0
      ? { numberOfEpisodes: work.episodesCount }
      : {}),
    ...(hasRealAggregateRating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(numericRating.toFixed(1)),
            bestRating: 10,
            worstRating: 1,
            ratingCount: Math.round(work.voteCount!),
          },
        }
      : {}),
    ...(work.cast && work.cast.length > 0
      ? {
          actor: work.cast.slice(0, 8).map((person) => ({
            '@type': 'Person',
            name: person.name,
          })),
        }
      : {}),
    potentialAction: {
      '@type': 'WatchAction',
      target: canonicalUrl,
    },
  };

  const breadcrumbSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'الرئيسية',
        item: `${safeBase}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: typeArabic === 'مسلسل' ? 'المسلسلات' : 'الأفلام',
        item: `${safeBase}/#showcase`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: work.title,
        item: canonicalUrl,
      },
    ],
  };

  const tags: string[] = [
    `<title>${escapeHtml(pageTitle)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${ROBOTS_INDEX_DIRECTIVE}" />`,
    `<meta name="googlebot" content="${ROBOTS_INDEX_DIRECTIVE}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(DEFAULT_SITE_NAME)}" />`,
    `<meta property="og:locale" content="ar_AR" />`,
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
  ];

  return tags.join('\n    ');
}

export function buildWorkBodyHtml(work: SeoWorkData, baseUrl: string): string {
  const safeBase = normalizeBaseUrl(baseUrl);
  const typeArabic = work.type === 'tv' ? 'مسلسل' : 'فيلم';
  const posterUrl = sanitizeHttpUrl(work.poster) || sanitizeHttpUrl(work.backdrop);
  const metaParts: string[] = [typeArabic];
  if (work.year) metaParts.push(work.year);
  if (work.genres.length > 0) metaParts.push(work.genres.slice(0, 3).join('، '));
  if (work.seasonsCount) metaParts.push(`${work.seasonsCount} موسم`);
  if (work.episodesCount) metaParts.push(`${work.episodesCount} حلقة`);

  const castHtml =
    work.cast && work.cast.length > 0
      ? `<section aria-label="أبرز الممثلين"><h2>أبرز الممثلين</h2><ul>${work.cast
          .slice(0, 8)
          .map(
            (person) =>
              `<li>${escapeHtml(person.name)}${person.character ? ` (${escapeHtml(person.character)})` : ''}</li>`,
          )
          .join('')}</ul></section>`
      : '';

  const relatedHtml =
    work.related && work.related.length > 0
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

export function buildHomeHeadHtml(baseUrl: string): string {
  const safeBase = normalizeBaseUrl(baseUrl);
  const canonicalUrl = `${safeBase}/`;
  const ogImage = getDefaultOgImage(safeBase);
  const websiteSchema: Record<string, unknown> = {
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

export function buildHomeBodyHtml(): string {
  return `<main dir="rtl" lang="ar" style="max-width:960px;margin:0 auto;padding:32px;font-family:Almarai,sans-serif;color:#fff;background:#020F17;">
  <h1>ترفيه سينمائي شامل لكل الفئات، وتعارف عفوي برسائل مؤقتة</h1>
  <p>${escapeHtml(HOME_DESCRIPTION)}</p>
  <p><a href="/app" style="color:#FACC15;">تحميل تطبيق I CINEMA</a></p>
</main>`;
}

export function buildAppHeadHtml(baseUrl: string): string {
  const safeBase = normalizeBaseUrl(baseUrl);
  const canonicalUrl = `${safeBase}/app`;
  const ogImage = getDefaultOgImage(safeBase);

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

export function buildAppBodyHtml(): string {
  return `<main dir="rtl" lang="ar" style="max-width:720px;margin:0 auto;padding:32px;font-family:Almarai,sans-serif;color:#fff;background:#020F17;">
  <h1>تحميل تطبيق I CINEMA</h1>
  <p>${escapeHtml(APP_DESCRIPTION)}</p>
  <p><a href="/" style="color:#FACC15;">العودة إلى الرئيسية</a></p>
</main>`;
}

export function buildNotFoundHeadHtml(): string {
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

export function buildNotFoundBodyHtml(): string {
  return `<main dir="rtl" lang="ar" style="max-width:720px;margin:0 auto;padding:32px;font-family:Almarai,sans-serif;color:#fff;background:#020F17;">
  <h1>العمل غير موجود</h1>
  <p>${escapeHtml(NOT_FOUND_DESCRIPTION)}</p>
  <p><a href="/" style="color:#FACC15;">العودة إلى الرئيسية</a></p>
</main>`;
}

export function buildRobotsTxt(baseUrl: string): string {
  const safeBase = normalizeBaseUrl(baseUrl);
  return `User-agent: *\nAllow: /\n\nSitemap: ${safeBase}/sitemap.xml\n`;
}

export function buildSitemapXml(entries: SitemapEntry[]): string {
  const body = entries
    .map((entry) => {
      const imageXml =
        entry.image && sanitizeHttpUrl(entry.image.loc)
          ? `\n    <image:image>\n      <image:loc>${escapeXml(entry.image.loc)}</image:loc>\n      <image:title>${escapeXml(entry.image.title)}</image:title>\n    </image:image>`
          : '';
      const freqXml = entry.changefreq
        ? `\n    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`
        : '';
      const prioXml = entry.priority
        ? `\n    <priority>${escapeXml(entry.priority)}</priority>`
        : '';
      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>${freqXml}${prioXml}${imageXml}\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;
}

export function buildSitemapIndexXml(
  baseUrl: string,
  pageCount: number,
  lastmod: string,
): string {
  const safeBase = normalizeBaseUrl(baseUrl);
  const sitemaps = Array.from({ length: pageCount }, (_, idx) => {
    const loc = `${safeBase}/sitemap/${idx + 1}.xml`;
    return `  <sitemap>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n  </sitemap>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemaps}\n</sitemapindex>\n`;
}

export function injectSeoIntoHtml(
  templateHtml: string,
  headHtml: string,
  bodyHtml: string,
): string {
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
