import {
  injectSeoIntoHtml,
  isValidMediaType,
  isValidNumericId,
  normalizeBaseUrl,
  ROBOTS_INDEX_DIRECTIVE,
  ROBOTS_NOINDEX_DIRECTIVE,
  safeDecodeSlug,
  type SeoCastMember,
  type SeoMediaType,
  type SeoRelatedWork,
  type SeoWorkData,
  type SitemapEntry,
  buildCanonicalWatchUrl,
} from '../../seo.ts';
import type { CfContext, CfEnv } from './types.ts';

const TMDB_API_BASE = 'https://api.themoviedb.org/3';
const TMDB_WEB_BASE = 'https://www.themoviedb.org';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280';

const POSITIVE_TTL_SEC = 48 * 60 * 60; // 48 hours
const NEGATIVE_TTL_SEC = 15 * 60; // 15 minutes

export interface EdgeWorkData extends SeoWorkData {
  source: 'tmdb-api' | 'tmdb-web';
}

interface SlugRecord {
  type: SeoMediaType;
  id: string;
  updatedAt: string;
  title?: string;
  image?: string;
}

function getEdgeCache(): {
  match(req: Request | string): Promise<Response | undefined>;
  put(req: Request | string, res: Response): Promise<void>;
} | null {
  const cachesObj = (globalThis as Record<string, any>).caches;
  return cachesObj?.default || null;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_match, dec) => String.fromCharCode(Number(dec)))
    .trim();
}

export function slugifyTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function getBaseUrl(env: CfEnv): string {
  return normalizeBaseUrl(env.SITE_URL);
}

export function parseWatchSlug(rawSlug: string): {
  valid: boolean;
  query: string;
  type?: SeoMediaType;
  year?: string;
} {
  const decoded = safeDecodeSlug(rawSlug);
  if (!decoded) return { valid: false, query: '' };

  const fullMatch = decoded.match(/^(movie|tv)-(.+)-((?:19|20)\d{2})$/i);
  if (fullMatch) {
    return {
      valid: true,
      type: fullMatch[1].toLowerCase() as SeoMediaType,
      query: fullMatch[2].replace(/[-_]+/g, ' ').trim(),
      year: fullMatch[3],
    };
  }

  const typeMatch = decoded.match(/^(movie|tv)-(.+)$/i);
  if (typeMatch) {
    return {
      valid: true,
      type: typeMatch[1].toLowerCase() as SeoMediaType,
      query: typeMatch[2].replace(/[-_]+/g, ' ').trim(),
    };
  }

  const normalized = decoded.replace(/[-_]+/g, ' ').trim();
  return { valid: Boolean(normalized), query: normalized };
}

function extractMetaContents(html: string, prop: string): string[] {
  const escaped = prop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']*)["']`,
    'gi',
  );
  const values: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    if (match[1]) values.push(decodeHtmlEntities(match[1]));
  }
  return values;
}

function getTmdbCreds(env: CfEnv): { bearer: string; apiKey: string } {
  return {
    bearer: (env.TMDB_READ_ACCESS_TOKEN || '').trim(),
    apiKey: (env.TMDB_API_KEY || '').trim(),
  };
}

async function readCacheJson<T>(
  env: CfEnv,
  cacheKey: string,
): Promise<{ hit: true; value: T } | { hit: false }> {
  if (env.SEO_KV) {
    try {
      const raw = await env.SEO_KV.get(cacheKey);
      if (raw) {
        return { hit: true, value: JSON.parse(raw) as T };
      }
    } catch {
      // Fallback to Cache API
    }
  }

  const edgeCache = getEdgeCache();
  if (edgeCache) {
    try {
      const keyUrl = `https://cache.internal/${encodeURIComponent(cacheKey)}`;
      const res = await edgeCache.match(keyUrl);
      if (res) {
        const value = (await res.json()) as T;
        return { hit: true, value };
      }
    } catch {
      // Ignore cache read error
    }
  }
  return { hit: false };
}

function writeCacheJson(
  ctx: CfContext<any>,
  cacheKey: string,
  value: unknown,
  ttlSec: number,
): void {
  const serialized = JSON.stringify(value);
  if (ctx.env.SEO_KV) {
    ctx.waitUntil(
      ctx.env.SEO_KV.put(cacheKey, serialized, { expirationTtl: ttlSec }).catch(
        () => undefined,
      ),
    );
  }
  const edgeCache = getEdgeCache();
  if (edgeCache) {
    const keyUrl = `https://cache.internal/${encodeURIComponent(cacheKey)}`;
    const response = new Response(serialized, {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': `public, max-age=${ttlSec}`,
      },
    });
    ctx.waitUntil(edgeCache.put(keyUrl, response).catch(() => undefined));
  }
}

async function fetchFromTmdbApi(
  env: CfEnv,
  type: SeoMediaType,
  id: string,
): Promise<EdgeWorkData | null> {
  const { bearer, apiKey } = getTmdbCreds(env);
  if (!bearer && !apiKey) return null;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (bearer) headers.Authorization = `Bearer ${bearer}`;

  const buildUrl = (lang: string, appendExtras = false) => {
    const url = new URL(`${TMDB_API_BASE}/${type}/${id}`);
    url.searchParams.set('language', lang);
    if (appendExtras) {
      url.searchParams.set('append_to_response', 'credits,recommendations');
    }
    if (!bearer && apiKey) url.searchParams.set('api_key', apiKey);
    return url.toString();
  };

  const resAr = await fetch(buildUrl('ar-SA', true), {
    headers,
    signal: AbortSignal.timeout(7000),
  });
  if (!resAr.ok) return null;

  const dataAr = (await resAr.json()) as Record<string, any>;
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
        const dataEn = (await resEn.json()) as Record<string, any>;
        if (!story && typeof dataEn.overview === 'string') {
          story = dataEn.overview.trim();
        }
        if (!title) {
          title = (type === 'tv' ? dataEn.name : dataEn.title) || title;
        }
      }
    } catch {
      // Ignore secondary fallback
    }
  }

  if (!title) return null;

  const rawDate =
    (type === 'tv' ? dataAr.first_air_date : dataAr.release_date) || '';
  const year =
    typeof rawDate === 'string' && rawDate.length >= 4
      ? rawDate.slice(0, 4)
      : '';
  const voteAvg =
    typeof dataAr.vote_average === 'number' ? dataAr.vote_average : 0;
  const voteCount =
    typeof dataAr.vote_count === 'number' && dataAr.vote_count > 0
      ? Math.round(dataAr.vote_count)
      : undefined;
  const rating = voteAvg > 0 ? voteAvg.toFixed(1) : '—';
  const genres = Array.isArray(dataAr.genres)
    ? dataAr.genres
        .map((g: { name?: string }) => g?.name)
        .filter((n: unknown): n is string => typeof n === 'string' && n.length > 0)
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

  const cast: SeoCastMember[] = (
    Array.isArray(dataAr.credits?.cast) ? dataAr.credits.cast.slice(0, 8) : []
  )
    .map((person: Record<string, any>) => ({
      name: typeof person?.name === 'string' ? person.name.trim() : '',
      character:
        typeof person?.character === 'string'
          ? person.character.trim()
          : undefined,
      photo:
        typeof person?.profile_path === 'string' && person.profile_path
          ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
          : undefined,
    }))
    .filter((m: SeoCastMember) => Boolean(m.name));

  const related: SeoRelatedWork[] = [];
  for (const item of Array.isArray(dataAr.recommendations?.results)
    ? dataAr.recommendations.results.slice(0, 8)
    : []) {
    const recType: SeoMediaType = isValidMediaType(item?.media_type)
      ? item.media_type
      : type;
    const recId = typeof item?.id === 'number' ? String(item.id) : '';
    const recTitle = String(
      (recType === 'tv' ? item?.name : item?.title) ||
        item?.original_name ||
        item?.original_title ||
        '',
    ).trim();
    if (!isValidNumericId(recId) || !recTitle) continue;
    const recDate = String(
      (recType === 'tv' ? item?.first_air_date : item?.release_date) || '',
    );
    const recYear = recDate.length >= 4 ? recDate.slice(0, 4) : '';
    const recSlug = slugifyTitle(recTitle) || `${recType}-${recId}`;
    related.push({
      id: recId,
      type: recType,
      title: recTitle,
      slug: recSlug,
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
    englishTitle:
      englishTitle && englishTitle !== title ? englishTitle : undefined,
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

async function fetchFromTmdbWeb(
  type: SeoMediaType,
  id: string,
): Promise<EdgeWorkData | null> {
  const fetchPage = async (lang: string): Promise<string | null> => {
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

  const yearMatch = htmlAr.match(
    /class="tag release_date">\s*\((\d{4})\)\s*<\/span>/i,
  );
  const year = yearMatch?.[1] || '';

  const scoreMatch = htmlAr.match(
    /class="user_score_chart"[^>]*data-percent="(\d+(?:\.\d+)?)"/i,
  );
  const scorePercent = scoreMatch ? Number(scoreMatch[1]) : 0;
  const rating = scorePercent > 0 ? (scorePercent / 10).toFixed(1) : '—';

  const voteCountMatch =
    htmlAr.match(/"(?:ratingCount|vote_count)"\s*:\s*(\d+)/i) ||
    htmlAr.match(/data-vote-count="(\d+)"/i);
  const parsedVotes = voteCountMatch ? Number(voteCountMatch[1]) : 0;
  const voteCount =
    Number.isFinite(parsedVotes) && parsedVotes > 0
      ? Math.round(parsedVotes)
      : undefined;

  const genres: string[] = [];
  const genresBlockMatch = htmlAr.match(
    /<span class="genres">([\s\S]*?)<\/span>/i,
  );
  if (genresBlockMatch?.[1]) {
    const linkRegex = /<a[^>]*>([^<]+)<\/a>/gi;
    let gMatch: RegExpExecArray | null;
    while ((gMatch = linkRegex.exec(genresBlockMatch[1])) !== null) {
      if (gMatch[1]) genres.push(decodeHtmlEntities(gMatch[1]));
    }
  }

  const poster = images.find((img) => img.includes('/t/p/w500/')) || images[0];
  const rawBackdrop =
    images.find((img) => img.includes('/t/p/w780/')) || images[1];
  const backdrop = rawBackdrop
    ? rawBackdrop.replace('/t/p/w780/', '/t/p/w1280/')
    : undefined;

  let seasonsCount: number | undefined;
  let episodesCount: number | undefined;
  if (type === 'tv') {
    const seasonNumbers = Array.from(
      new Set([...htmlAr.matchAll(/\/season\/(\d+)/g)].map((m) => Number(m[1]))),
    ).filter((n) => n > 0);
    if (seasonNumbers.length > 0) seasonsCount = Math.max(...seasonNumbers);
    const epMatch = htmlAr.match(/(\d+)\s*(?:حلقة|حلقات|Episodes|Episode)/i);
    if (epMatch?.[1]) {
      const parsedEp = Number(epMatch[1]);
      if (parsedEp > 0 && parsedEp < 5000) episodesCount = parsedEp;
    }
  }

  const castMatches = [
    ...htmlAr.matchAll(
      /<li class="card">[\s\S]*?(?:<img[^>]*src="([^"]+)"[\s\S]*?)?<p><a[^>]*>([^<]+)<\/a><\/p>(?:[\s\S]*?<p class="character">([^<]*)<\/p>)?/g,
    ),
  ];
  const cast: SeoCastMember[] = castMatches
    .slice(0, 8)
    .map((m) => ({
      name: decodeHtmlEntities(m[2] || ''),
      character: m[3]
        ? decodeHtmlEntities(m[3].replace(/\s+/g, ' '))
        : undefined,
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

async function searchTmdbByQuery(
  env: CfEnv,
  params: { query: string; type?: SeoMediaType; year?: string },
): Promise<{ type: SeoMediaType; id: string } | null> {
  const cleanQuery = params.query.trim().slice(0, 120);
  if (!cleanQuery) return null;

  const { bearer, apiKey } = getTmdbCreds(env);
  if (bearer || apiKey) {
    const runApi = async (lang: string) => {
      try {
        const endpoint = params.type ? `/search/${params.type}` : '/search/multi';
        const url = new URL(`${TMDB_API_BASE}${endpoint}`);
        url.searchParams.set('query', cleanQuery);
        url.searchParams.set('language', lang);
        if (params.year && params.type === 'movie') {
          url.searchParams.set('year', params.year);
        } else if (params.year && params.type === 'tv') {
          url.searchParams.set('first_air_date_year', params.year);
        }
        if (!bearer && apiKey) url.searchParams.set('api_key', apiKey);
        const headers: Record<string, string> = { Accept: 'application/json' };
        if (bearer) headers.Authorization = `Bearer ${bearer}`;
        const res = await fetch(url.toString(), {
          headers,
          signal: AbortSignal.timeout(7000),
        });
        if (!res.ok) return null;
        const data = (await res.json()) as {
          results?: Array<Record<string, any>>;
        };
        const candidates = (data.results || []).filter((item) => {
          const itemType = params.type || item.media_type;
          return isValidMediaType(itemType) && typeof item.id === 'number';
        });
        if (candidates.length === 0) return null;
        const yearFiltered = params.year
          ? candidates.filter((item) => {
              const d = String(item.release_date || item.first_air_date || '');
              return d.startsWith(params.year!);
            })
          : candidates;
        const pool = yearFiltered.length > 0 ? yearFiltered : candidates;
        const lower = cleanQuery.toLowerCase();
        const exact = pool.find((item) => {
          const t = String(item.title || item.name || '').trim().toLowerCase();
          const ot = String(item.original_title || item.original_name || '')
            .trim()
            .toLowerCase();
          return t === lower || ot === lower;
        });
        const winner = exact || pool[0];
        return {
          type: (params.type || winner.media_type) as SeoMediaType,
          id: String(winner.id),
        };
      } catch {
        return null;
      }
    };

    const arHit = await runApi('ar-SA');
    if (arHit) return arHit;
    const enHit = await runApi('en-US');
    if (enHit) return enHit;
  }

  const runWeb = async (lang: string) => {
    try {
      const section = params.type ? `/search/${params.type}` : '/search';
      const searchTerm = params.year ? `${cleanQuery} ${params.year}` : cleanQuery;
      const webUrl = `${TMDB_WEB_BASE}${section}?query=${encodeURIComponent(searchTerm)}&language=${encodeURIComponent(lang)}`;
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
        .map((m) => ({ type: m[1] as SeoMediaType, id: m[2] }))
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

export async function resolveWorkDetails(
  ctx: CfContext<any>,
  params: {
    type?: SeoMediaType;
    id?: string;
    query?: string;
    year?: string;
  },
): Promise<EdgeWorkData | null> {
  let type: SeoMediaType | undefined = params.type;
  let id = params.id?.trim() || '';

  if (!isValidNumericId(id)) {
    if (!params.query) return null;
    const searchKey = `search:${params.type || 'any'}:${params.year || 'any'}:${params.query.trim().toLowerCase()}`;
    const cachedSearch = await readCacheJson<{ work: EdgeWorkData | null }>(
      ctx.env,
      searchKey,
    );
    if (cachedSearch.hit) return cachedSearch.value.work;

    const hit = await searchTmdbByQuery(ctx.env, {
      query: params.query,
      type: params.type,
      year: params.year,
    });
    if (!hit) {
      writeCacheJson(ctx, searchKey, { work: null }, NEGATIVE_TTL_SEC);
      return null;
    }
    type = hit.type;
    id = hit.id;
  }

  const finalType: SeoMediaType = type === 'tv' ? 'tv' : 'movie';
  if (!isValidNumericId(id)) return null;

  const workKey = `work:${finalType}:${id}`;
  const cachedWork = await readCacheJson<{ work: EdgeWorkData | null }>(
    ctx.env,
    workKey,
  );
  if (cachedWork.hit) return cachedWork.value.work;

  const fromApi = await fetchFromTmdbApi(ctx.env, finalType, id);
  const work = fromApi || (await fetchFromTmdbWeb(finalType, id));

  if (!work) {
    writeCacheJson(ctx, workKey, { work: null }, NEGATIVE_TTL_SEC);
    return null;
  }

  writeCacheJson(ctx, workKey, { work }, POSITIVE_TTL_SEC);
  if (params.query) {
    const searchKey = `search:${params.type || 'any'}:${params.year || 'any'}:${params.query.trim().toLowerCase()}`;
    writeCacheJson(ctx, searchKey, { work }, POSITIVE_TTL_SEC);
  }
  return work;
}

export async function buildDynamicSitemapEntries(
  ctx: CfContext<any>,
): Promise<SitemapEntry[]> {
  const baseUrl = getBaseUrl(ctx.env);
  const today = new Date().toISOString().split('T')[0];
  const entries: SitemapEntry[] = [
    { loc: `${baseUrl}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
    { loc: `${baseUrl}/app`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
  ];

  const seen = new Set<string>();
  const { bearer, apiKey } = getTmdbCreds(ctx.env);
  const discovered: SlugRecord[] = [];

  if (bearer || apiKey) {
    const endpoints = [
      '/trending/all/week?language=ar-SA',
      '/discover/tv?language=ar-SA&with_original_language=ar&sort_by=popularity.desc',
      '/discover/movie?language=ar-SA&with_original_language=ar&sort_by=popularity.desc',
    ];
    const headers: Record<string, string> = { Accept: 'application/json' };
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
        const data = (await res.json()) as {
          results?: Array<Record<string, any>>;
        };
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
          if (!isValidMediaType(itemType) || typeof item.id !== 'number' || !title) {
            continue;
          }
          const key = `${itemType}:${item.id}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const imagePath = item.backdrop_path
            ? `${TMDB_BACKDROP_BASE}${item.backdrop_path}`
            : item.poster_path
              ? `${TMDB_IMAGE_BASE}${item.poster_path}`
              : undefined;
          discovered.push({
            type: itemType,
            id: String(item.id),
            updatedAt: today,
            title,
            image: imagePath,
          });
        }
      }),
    );
  }

  for (const item of discovered) {
    const slug = slugifyTitle(item.title || '') || `${item.type}-${item.id}`;
    entries.push({
      loc: buildCanonicalWatchUrl(baseUrl, slug),
      lastmod: item.updatedAt,
      changefreq: 'daily',
      priority: '0.9',
      ...(item.image && item.title
        ? { image: { loc: item.image, title: item.title } }
        : {}),
    });
  }

  return entries;
}

export async function serveAssetHtmlWithSeo(
  ctx: CfContext<any>,
  options: {
    statusCode: number;
    headHtml: string;
    bodyHtml: string;
  },
): Promise<Response> {
  const indexUrl = new URL('/index.html', ctx.request.url);
  const assetRes = await ctx.env.ASSETS.fetch(new Request(indexUrl.toString()));
  const templateHtml = await assetRes.text();
  const html = injectSeoIntoHtml(templateHtml, options.headHtml, options.bodyHtml);
  const robotsHeader =
    options.statusCode === 200 ? ROBOTS_INDEX_DIRECTIVE : ROBOTS_NOINDEX_DIRECTIVE;

  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'X-Robots-Tag': robotsHeader,
    'Cache-Control':
      options.statusCode === 200
        ? 'public, max-age=300, s-maxage=3600'
        : 'no-store',
  });

  if (ctx.request.method === 'HEAD') {
    return new Response(null, { status: options.statusCode, headers });
  }
  return new Response(html, { status: options.statusCode, headers });
}
