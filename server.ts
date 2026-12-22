import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildAppBodyHtml,
  buildAppHeadHtml,
  buildCanonicalWatchUrl,
  buildHomeBodyHtml,
  buildHomeHeadHtml,
  buildNotFoundBodyHtml,
  buildNotFoundHeadHtml,
  buildRobotsTxt,
  buildSitemapIndexXml,
  buildSitemapXml,
  buildWorkBodyHtml,
  buildWorkHeadHtml,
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
  type SitemapEntry,
} from './seo.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const BASE_URL = normalizeBaseUrl(process.env.SITE_URL);
const TMDB_API_BASE = 'https://api.themoviedb.org/3';
const TMDB_WEB_BASE = 'https://www.themoviedb.org';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280';

const POSITIVE_CACHE_TTL_MS = 48 * 60 * 60 * 1000; // 48 hours
const NEGATIVE_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const TRENDING_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const MAX_CACHE_ENTRIES = 1000;
const SITEMAP_PAGE_SIZE = 50000;

const CACHE_DIR = path.resolve(__dirname, '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'tmdb-seo-cache.json');

interface WorkApiResponse {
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
  source: 'tmdb-api' | 'tmdb-web';
}

interface PositiveCacheEntry {
  data: WorkApiResponse;
  expiresAt: number;
  updatedAt: string;
}

interface NegativeCacheEntry {
  expiresAt: number;
}

interface SlugMappingEntry {
  type: 'tv' | 'movie';
  id: string;
  updatedAt: string;
}

interface PersistedCacheFile {
  works: Record<string, PositiveCacheEntry>;
  slugs: Record<string, SlugMappingEntry>;
  lastTrendingSync?: number;
}

const workCache = new Map<string, PositiveCacheEntry>();
const negativeCache = new Map<string, NegativeCacheEntry>();
const slugRegistry = new Map<string, SlugMappingEntry>();
let lastTrendingSync = 0;
let persistTimer: ReturnType<typeof setTimeout> | null = null;

function loadPersistedCache(): void {
  try {
    if (!fs.existsSync(CACHE_FILE)) return;
    const raw = fs.readFileSync(CACHE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedCacheFile>;
    const now = Date.now();

    if (parsed.works && typeof parsed.works === 'object') {
      for (const [k, entry] of Object.entries(parsed.works)) {
        if (entry && entry.data && entry.expiresAt > now) {
          workCache.set(k, entry);
        }
      }
    }

    if (parsed.slugs && typeof parsed.slugs === 'object') {
      for (const [slug, entry] of Object.entries(parsed.slugs)) {
        if (
          slug &&
          entry &&
          (entry.type === 'tv' || entry.type === 'movie') &&
          /^\d{1,12}$/.test(entry.id)
        ) {
          slugRegistry.set(slug, entry);
        }
      }
    }

    if (typeof parsed.lastTrendingSync === 'number') {
      lastTrendingSync = parsed.lastTrendingSync;
    }
  } catch {
    // Ignore corrupted cache file and start clean
  }
}

function schedulePersistCache(): void {
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    try {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
      const payload: PersistedCacheFile = {
        works: Object.fromEntries(workCache.entries()),
        slugs: Object.fromEntries(slugRegistry.entries()),
        lastTrendingSync,
      };
      fs.writeFileSync(CACHE_FILE, JSON.stringify(payload), 'utf-8');
    } catch {
      // Ignore write failures in read-only containers
    }
  }, 800);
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

function slugifyTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function registerCanonicalSlug(work: Omit<WorkApiResponse, 'slug'>): string {
  const baseSlug = slugifyTitle(work.title) || `${work.type}-${work.id}`;
  const existing = slugRegistry.get(baseSlug);

  let chosenSlug = baseSlug;
  if (existing && (existing.type !== work.type || existing.id !== work.id)) {
    const disambiguator = work.year || work.id;
    chosenSlug = `${work.type}-${baseSlug}-${disambiguator}`;
    const existingDisamb = slugRegistry.get(chosenSlug);
    if (
      existingDisamb &&
      (existingDisamb.type !== work.type || existingDisamb.id !== work.id)
    ) {
      chosenSlug = `${work.type}-${baseSlug}-${work.id}`;
    }
  }

  slugRegistry.set(chosenSlug, {
    type: work.type,
    id: work.id,
    updatedAt: new Date().toISOString().split('T')[0],
  });
  return chosenSlug;
}

function getPositiveCachedWork(key: string): WorkApiResponse | null {
  const entry = workCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    workCache.delete(key);
    return null;
  }
  return entry.data;
}

function isNegativelyCached(key: string): boolean {
  const entry = negativeCache.get(key);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    negativeCache.delete(key);
    return false;
  }
  return true;
}

function setPositiveCachedWork(key: string, data: WorkApiResponse): void {
  if (workCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = workCache.keys().next().value;
    if (oldestKey) workCache.delete(oldestKey);
  }
  workCache.set(key, {
    data,
    expiresAt: Date.now() + POSITIVE_CACHE_TTL_MS,
    updatedAt: new Date().toISOString().split('T')[0],
  });
  negativeCache.delete(key);
  schedulePersistCache();
}

function setNegativeCached(key: string): void {
  if (negativeCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = negativeCache.keys().next().value;
    if (oldestKey) negativeCache.delete(oldestKey);
  }
  negativeCache.set(key, {
    expiresAt: Date.now() + NEGATIVE_CACHE_TTL_MS,
  });
}

function parseWatchSlug(rawSlug: string): {
  valid: boolean;
  query: string;
  type?: SeoMediaType;
  year?: string;
} {
  const decoded = safeDecodeSlug(rawSlug);
  if (!decoded) {
    return { valid: false, query: '' };
  }

  // Exact disambiguated pattern: {type}-{slug}-{year}
  const fullMatch = decoded.match(/^(movie|tv)-(.+)-((?:19|20)\d{2})$/i);
  if (fullMatch) {
    return {
      valid: true,
      type: fullMatch[1].toLowerCase() as 'tv' | 'movie',
      query: fullMatch[2].replace(/[-_]+/g, ' ').trim(),
      year: fullMatch[3],
    };
  }

  // Optional type-only prefix: {type}-{slug}
  const typeMatch = decoded.match(/^(movie|tv)-(.+)$/i);
  if (typeMatch) {
    return {
      valid: true,
      type: typeMatch[1].toLowerCase() as 'tv' | 'movie',
      query: typeMatch[2].replace(/[-_]+/g, ' ').trim(),
    };
  }

  const normalized = decoded.replace(/[-_]+/g, ' ').trim();
  return { valid: Boolean(normalized), query: normalized };
}

function upgradeToWideBackdrop(url?: string): string | undefined {
  if (!url) return undefined;
  return url.replace('/t/p/w780/', '/t/p/w1280/');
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

function getTmdbCredentials(): { bearer: string; apiKey: string } {
  return {
    bearer: process.env.TMDB_READ_ACCESS_TOKEN?.trim() || '',
    apiKey: process.env.TMDB_API_KEY?.trim() || '',
  };
}

async function fetchFromTmdbApi(
  type: 'tv' | 'movie',
  id: string,
): Promise<WorkApiResponse | null> {
  const { bearer, apiKey } = getTmdbCredentials();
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
      // Ignore secondary fallback error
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
        .filter(
          (n: unknown): n is string => typeof n === 'string' && n.length > 0,
        )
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

  const rawCast = Array.isArray(dataAr.credits?.cast)
    ? dataAr.credits.cast.slice(0, 8)
    : [];
  const cast: SeoCastMember[] = rawCast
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

  const rawRecs = Array.isArray(dataAr.recommendations?.results)
    ? dataAr.recommendations.results.slice(0, 8)
    : [];
  const related: SeoRelatedWork[] = [];
  for (const item of rawRecs) {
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
    const recSlug = registerCanonicalSlug({
      id: recId,
      type: recType,
      title: recTitle,
      story: '',
      rating: '—',
      year: recYear,
      genres: [],
      source: 'tmdb-api',
    });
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

  const baseWork: Omit<WorkApiResponse, 'slug'> = {
    id,
    type,
    title,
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

  return {
    ...baseWork,
    slug: registerCanonicalSlug(baseWork),
  };
}

async function fetchFromTmdbWeb(
  type: 'tv' | 'movie',
  id: string,
): Promise<WorkApiResponse | null> {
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
      const enDescriptions = extractMetaContents(htmlEn, 'og:description');
      const enTitles = extractMetaContents(htmlEn, 'og:title');
      if (enDescriptions[0]) story = enDescriptions[0];
      if (!title && enTitles[0]) title = enTitles[0];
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

  const genresBlockMatch = htmlAr.match(
    /<span class="genres">([\s\S]*?)<\/span>/i,
  );
  const genres: string[] = [];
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
  const backdrop = upgradeToWideBackdrop(rawBackdrop);

  let seasonsCount: number | undefined;
  let episodesCount: number | undefined;
  if (type === 'tv') {
    const seasonNumbers = Array.from(
      new Set(
        [...htmlAr.matchAll(/\/season\/(\d+)/g)].map((m) => Number(m[1])),
      ),
    ).filter((n) => n > 0);
    if (seasonNumbers.length > 0) {
      seasonsCount = Math.max(...seasonNumbers);
    }

    const epMatch = htmlAr.match(/(\d+)\s*(?:حلقة|حلقات|Episodes|Episode)/i);
    if (epMatch?.[1]) {
      const parsedEp = Number(epMatch[1]);
      if (parsedEp > 0 && parsedEp < 5000) {
        episodesCount = parsedEp;
      }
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

  // Extract real recommendations from TMDB page HTML when present
  const related: SeoRelatedWork[] = [];
  const recSectionMatch = htmlAr.match(
    /id="recommendation_waypoint"[\s\S]*?(?:<\/section>)/i,
  );
  if (recSectionMatch?.[0]) {
    const recSeen = new Set<string>();
    const recRegex =
      /href="\/(tv|movie)\/(\d+)[^"]*"[^>]*title="([^"]+)"(?:[\s\S]{0,400}?src="(https:\/\/image\.tmdb\.org\/[^"]+)")?/gi;
    let rMatch: RegExpExecArray | null;
    while (
      (rMatch = recRegex.exec(recSectionMatch[0])) !== null &&
      related.length < 8
    ) {
      const recType = rMatch[1] as SeoMediaType;
      const recId = rMatch[2];
      const recTitle = decodeHtmlEntities(rMatch[3] || '');
      const key = `${recType}:${recId}`;
      if (
        !recTitle ||
        key === `${type}:${id}` ||
        recSeen.has(key) ||
        !isValidNumericId(recId)
      ) {
        continue;
      }
      recSeen.add(key);
      const recSlug = registerCanonicalSlug({
        id: recId,
        type: recType,
        title: recTitle,
        story: '',
        rating: '—',
        year: '',
        genres: [],
        source: 'tmdb-web',
      });
      related.push({
        id: recId,
        type: recType,
        title: recTitle,
        slug: recSlug,
        poster: rMatch[4] || undefined,
      });
    }
  }

  const baseWork: Omit<WorkApiResponse, 'slug'> = {
    id,
    type,
    title,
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
    related: related.length > 0 ? related : undefined,
    source: 'tmdb-web',
  };

  return {
    ...baseWork,
    slug: registerCanonicalSlug(baseWork),
  };
}

async function searchTmdbByQuery(params: {
  query: string;
  type?: 'tv' | 'movie';
  year?: string;
}): Promise<{ type: 'tv' | 'movie'; id: string } | null> {
  const cleanQuery = params.query.trim().slice(0, 120);
  if (!cleanQuery) return null;

  const { bearer, apiKey } = getTmdbCredentials();

  if (bearer || apiKey) {
    const runApiSearch = async (lang: string) => {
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
          return (
            (itemType === 'tv' || itemType === 'movie') &&
            typeof item.id === 'number'
          );
        });
        if (candidates.length === 0) return null;

        const yearFiltered = params.year
          ? candidates.filter((item) => {
              const d = item.release_date || item.first_air_date || '';
              return typeof d === 'string' && d.startsWith(params.year!);
            })
          : candidates;

        const pool = yearFiltered.length > 0 ? yearFiltered : candidates;
        const lowerQuery = cleanQuery.toLowerCase();
        const exact = pool.find((item) => {
          const t = String(item.title || item.name || '').trim().toLowerCase();
          const ot = String(item.original_title || item.original_name || '')
            .trim()
            .toLowerCase();
          return t === lowerQuery || ot === lowerQuery;
        });

        const winner = exact || pool[0];
        return {
          type: (params.type || winner.media_type) as 'tv' | 'movie',
          id: String(winner.id),
        };
      } catch {
        return null;
      }
    };

    const arHit = await runApiSearch('ar-SA');
    if (arHit) return arHit;
    const enHit = await runApiSearch('en-US');
    if (enHit) return enHit;
  }

  const runWebSearch = async (lang: string) => {
    try {
      const section = params.type ? `/search/${params.type}` : '/search';
      const searchTerm = params.year
        ? `${cleanQuery} ${params.year}`
        : cleanQuery;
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
        .map((m) => ({ type: m[1] as 'tv' | 'movie', id: m[2] }))
        .filter((item) => !params.type || item.type === params.type);
      return filtered[0] || null;
    } catch {
      return null;
    }
  };

  const webAr = await runWebSearch('ar');
  if (webAr) return webAr;
  return runWebSearch('en-US');
}

async function resolveWorkDetails(params: {
  type?: 'tv' | 'movie';
  id?: string;
  query?: string;
  year?: string;
  rawSlug?: string;
}): Promise<WorkApiResponse | null> {
  let type: 'tv' | 'movie' | undefined = params.type;
  let id = params.id?.trim() || '';

  // Check exact slug registry first
  if (!/^\d{1,12}$/.test(id) && params.rawSlug) {
    let decodedSlug = '';
    try {
      decodedSlug = slugifyTitle(decodeURIComponent(params.rawSlug));
    } catch {
      return null;
    }
    const mapped = slugRegistry.get(decodedSlug);
    if (mapped) {
      type = mapped.type;
      id = mapped.id;
    }
  }

  // Search by query if no numeric ID resolved yet
  if (!/^\d{1,12}$/.test(id)) {
    if (!params.query) return null;
    const normQuery = `${params.type || 'any'}:${params.year || 'any'}:${params.query.trim().toLowerCase()}`;
    const searchCacheKey = `search:${normQuery}`;

    const cachedSearch = getPositiveCachedWork(searchCacheKey);
    if (cachedSearch) return cachedSearch;
    if (isNegativelyCached(searchCacheKey)) return null;

    const hit = await searchTmdbByQuery({
      query: params.query,
      type: params.type,
      year: params.year,
    });
    if (!hit) {
      setNegativeCached(searchCacheKey);
      return null;
    }
    type = hit.type;
    id = hit.id;
  }

  const finalType: 'tv' | 'movie' = type === 'tv' ? 'tv' : 'movie';
  if (!/^\d{1,12}$/.test(id)) return null;

  const cacheKey = `${finalType}:${id}`;
  const cached = getPositiveCachedWork(cacheKey);
  if (cached) {
    if (params.query) {
      const normQuery = `${params.type || 'any'}:${params.year || 'any'}:${params.query.trim().toLowerCase()}`;
      setPositiveCachedWork(`search:${normQuery}`, cached);
    }
    return cached;
  }
  if (isNegativelyCached(cacheKey)) return null;

  const fromApi = await fetchFromTmdbApi(finalType, id);
  const work = fromApi || (await fetchFromTmdbWeb(finalType, id));

  if (!work) {
    setNegativeCached(cacheKey);
    return null;
  }

  setPositiveCachedWork(cacheKey, work);
  if (params.query) {
    const normQuery = `${params.type || 'any'}:${params.year || 'any'}:${params.query.trim().toLowerCase()}`;
    setPositiveCachedWork(`search:${normQuery}`, work);
  }
  return work;
}

// Dynamically seed sitemap from live TMDB trending/popular lists (Zero hardcoded titles/IDs)
async function syncDynamicSitemapFromTmdb(): Promise<void> {
  if (Date.now() - lastTrendingSync < TRENDING_CACHE_TTL_MS && slugRegistry.size > 0) {
    return;
  }
  lastTrendingSync = Date.now();

  const { bearer, apiKey } = getTmdbCredentials();
  const discovered: Array<{ type: 'tv' | 'movie'; id: string }> = [];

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
        for (const item of (data.results || []).slice(0, 12)) {
          const itemType =
            ep.includes('/discover/tv')
              ? 'tv'
              : ep.includes('/discover/movie')
                ? 'movie'
                : item.media_type;
          if (
            (itemType === 'tv' || itemType === 'movie') &&
            typeof item.id === 'number'
          ) {
            discovered.push({ type: itemType, id: String(item.id) });
          }
        }
      }),
    );
  } else {
    // Public TMDB trending pages fallback (still 100% dynamic, zero hardcoded works)
    const pages: Array<{ path: string; type: 'tv' | 'movie' }> = [
      { path: '/tv?language=ar', type: 'tv' },
      { path: '/movie?language=ar', type: 'movie' },
    ];
    await Promise.allSettled(
      pages.map(async ({ path: pagePath, type }) => {
        try {
          const res = await fetch(`${TMDB_WEB_BASE}${pagePath}`, {
            headers: {
              'User-Agent': 'curl/8.5.0',
              Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
            },
            signal: AbortSignal.timeout(7000),
          });
          if (!res.ok) return;
          const html = await res.text();
          const ids = Array.from(
            new Set(
              [...html.matchAll(new RegExp(`href="/${type}/(\\d+)`, 'g'))].map(
                (m) => m[1],
              ),
            ),
          ).slice(0, 10);
          for (const id of ids) {
            discovered.push({ type, id });
          }
        } catch {
          // Ignore transient network failures
        }
      }),
    );
  }

  // Resolve up to 16 items per sync to avoid rate limiting
  const unique = new Map<string, { type: 'tv' | 'movie'; id: string }>();
  for (const item of discovered) {
    unique.set(`${item.type}:${item.id}`, item);
  }

  const batch = Array.from(unique.values()).slice(0, 16);
  for (const item of batch) {
    const key = `${item.type}:${item.id}`;
    if (!getPositiveCachedWork(key)) {
      await resolveWorkDetails({ type: item.type, id: item.id }).catch(() => null);
    }
  }
  schedulePersistCache();
}

function attachRelatedWorks(work: WorkApiResponse): WorkApiResponse {
  if (work.related && work.related.length > 0) {
    return work;
  }
  const seen = new Set<string>([`${work.type}:${work.id}`]);
  const sameType: SeoRelatedWork[] = [];
  const otherType: SeoRelatedWork[] = [];

  for (const [key, entry] of workCache.entries()) {
    if (key.startsWith('search:') || Date.now() > entry.expiresAt) continue;
    const item = entry.data;
    const itemKey = `${item.type}:${item.id}`;
    if (seen.has(itemKey)) continue;
    seen.add(itemKey);
    const ref: SeoRelatedWork = {
      id: item.id,
      type: item.type,
      title: item.title,
      slug: item.slug,
      poster: item.poster,
      year: item.year || undefined,
    };
    if (item.type === work.type) sameType.push(ref);
    else otherType.push(ref);
  }

  const combined = [...sameType, ...otherType].slice(0, 6);
  if (combined.length === 0) return work;
  return { ...work, related: combined };
}

async function startServer() {
  loadPersistedCache();

  const app = express();
  app.disable('x-powered-by');

  app.get('/export/i-cinema-cloudflare.zip', (_req: Request, res: Response) => {
    const zipPath = path.resolve(__dirname, 'export', 'i-cinema-cloudflare.zip');
    if (!fs.existsSync(zipPath)) {
      res
        .status(404)
        .set('X-Robots-Tag', ROBOTS_NOINDEX_DIRECTIVE)
        .type('text/plain; charset=utf-8')
        .send('Export archive not found');
      return;
    }
    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="i-cinema-cloudflare.zip"',
      'X-Robots-Tag': ROBOTS_NOINDEX_DIRECTIVE,
      'Cache-Control': 'no-store',
    });
    res.sendFile(zipPath);
  });

  app.get('/export/i-cinema-static-and-worker.zip', (_req: Request, res: Response) => {
    const zipPath = path.resolve(__dirname, 'export', 'i-cinema-static-and-worker.zip');
    if (!fs.existsSync(zipPath)) {
      res
        .status(404)
        .set('X-Robots-Tag', ROBOTS_NOINDEX_DIRECTIVE)
        .type('text/plain; charset=utf-8')
        .send('Static export archive not found');
      return;
    }
    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="i-cinema-static-and-worker.zip"',
      'X-Robots-Tag': ROBOTS_NOINDEX_DIRECTIVE,
      'Cache-Control': 'no-store',
    });
    res.sendFile(zipPath);
  });

  app.get('/export/worker.js', (_req: Request, res: Response) => {
    const workerPath = path.resolve(__dirname, 'worker.js');
    if (!fs.existsSync(workerPath)) {
      res
        .status(404)
        .set('X-Robots-Tag', ROBOTS_NOINDEX_DIRECTIVE)
        .type('text/plain; charset=utf-8')
        .send('worker.js not found');
      return;
    }
    res.set({
      'Content-Type': 'application/javascript; charset=utf-8',
      'Content-Disposition': 'attachment; filename="worker.js"',
      'X-Robots-Tag': ROBOTS_NOINDEX_DIRECTIVE,
      'Cache-Control': 'no-store',
    });
    res.sendFile(workerPath);
  });

  app.get('/robots.txt', (_req: Request, res: Response) => {
    res
      .status(200)
      .set({
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      })
      .send(buildRobotsTxt(BASE_URL));
  });

  const buildSitemapEntries = (): SitemapEntry[] => {
    const today = new Date().toISOString().split('T')[0];
    const items: SitemapEntry[] = [
      { loc: `${BASE_URL}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
      { loc: `${BASE_URL}/app`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
    ];
    for (const [slug, meta] of slugRegistry.entries()) {
      const cached = getPositiveCachedWork(`${meta.type}:${meta.id}`);
      const imageLoc = cached?.backdrop || cached?.poster;
      items.push({
        loc: buildCanonicalWatchUrl(BASE_URL, slug),
        lastmod: meta.updatedAt || today,
        changefreq: 'daily',
        priority: '0.9',
        ...(imageLoc && cached?.title
          ? { image: { loc: imageLoc, title: cached.title } }
          : {}),
      });
    }
    return items;
  };

  app.get('/sitemap.xml', async (_req: Request, res: Response) => {
    await syncDynamicSitemapFromTmdb().catch(() => undefined);

    const entries = buildSitemapEntries();
    if (entries.length > SITEMAP_PAGE_SIZE) {
      const pageCount = Math.ceil(entries.length / SITEMAP_PAGE_SIZE);
      const today = new Date().toISOString().split('T')[0];
      res
        .status(200)
        .set({
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        })
        .send(buildSitemapIndexXml(BASE_URL, pageCount, today));
      return;
    }

    res
      .status(200)
      .set({
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      })
      .send(buildSitemapXml(entries));
  });

  app.get('/sitemap/:page.xml', (req: Request, res: Response) => {
    const pageNum = Number(req.params.page);
    if (!Number.isInteger(pageNum) || pageNum < 1) {
      res.status(404).type('text/plain; charset=utf-8').send('Not found');
      return;
    }
    const all = buildSitemapEntries();
    const start = (pageNum - 1) * SITEMAP_PAGE_SIZE;
    const slice = all.slice(start, start + SITEMAP_PAGE_SIZE);
    if (slice.length === 0) {
      res.status(404).type('text/plain; charset=utf-8').send('Not found');
      return;
    }
    res
      .status(200)
      .set({
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      })
      .send(buildSitemapXml(slice));
  });

  app.get('/api/work', async (req: Request, res: Response) => {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const rawType =
      typeof req.query.type === 'string'
        ? req.query.type.trim().toLowerCase()
        : '';
    const rawYear =
      typeof req.query.year === 'string' ? req.query.year.trim() : '';
    const rawId = typeof req.query.id === 'string' ? req.query.id.trim() : '';

    if (rawType && !isValidMediaType(rawType)) {
      res.status(400).json({ error: 'Invalid media type' });
      return;
    }
    const validType = isValidMediaType(rawType) ? rawType : undefined;
    const validYear = /^(?:19|20)\d{2}$/.test(rawYear) ? rawYear : undefined;

    if (rawQuery) {
      if (rawQuery.length > 160) {
        res.status(400).json({ error: 'Search query too long' });
        return;
      }
      try {
        const result = await resolveWorkDetails({
          query: rawQuery,
          type: validType,
          year: validYear,
          rawSlug: rawQuery,
        });
        if (!result) {
          res.status(404).json({ error: 'Work not found', notFound: true });
          return;
        }
        res.json(attachRelatedWorks(result));
      } catch {
        res.status(502).json({ error: 'Failed to resolve work by query' });
      }
      return;
    }

    if (!isValidNumericId(rawId)) {
      res.status(400).json({ error: 'Invalid type, id, or query' });
      return;
    }

    try {
      const result = await resolveWorkDetails({
        type: validType || 'movie',
        id: rawId,
      });
      if (!result) {
        res.status(404).json({ error: 'Work not found', notFound: true });
        return;
      }
      res.json(attachRelatedWorks(result));
    } catch {
      res.status(502).json({ error: 'Failed to fetch work details' });
    }
  });

  let renderHtmlTemplate: (req: Request, rawHtml: string) => Promise<string> =
    async (_req, rawHtml) => rawHtml;

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');
  let viteServer: Awaited<ReturnType<typeof import('vite')['createServer']>> | null =
    null;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    viteServer = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    renderHtmlTemplate = async (req, rawHtml) => {
      try {
        return await viteServer!.transformIndexHtml(req.originalUrl, rawHtml);
      } catch {
        return viteServer!.transformIndexHtml('/', rawHtml);
      }
    };
  } else {
    app.use(express.static(distDir, { index: false }));
  }

  const serveHtmlWithSeo = async (req: Request, res: Response) => {
    const indexPath = isProd
      ? path.join(distDir, 'index.html')
      : path.resolve(__dirname, 'index.html');
    if (!fs.existsSync(indexPath)) {
      res
        .status(404)
        .set('X-Robots-Tag', ROBOTS_NOINDEX_DIRECTIVE)
        .send('Not found');
      return;
    }

    const templateHtml = fs.readFileSync(indexPath, 'utf-8');
    let headHtml = buildHomeHeadHtml(BASE_URL);
    let bodyHtml = buildHomeBodyHtml();
    let statusCode = 200;
    const cleanPath = req.path.replace(/\/+$/, '') || '/';

    try {
      if (cleanPath.startsWith('/watch/')) {
        const rawSlug = cleanPath.slice('/watch/'.length);
        const parsed = parseWatchSlug(rawSlug);
        if (!parsed.valid) {
          statusCode = 404;
          headHtml = buildNotFoundHeadHtml();
          bodyHtml = buildNotFoundBodyHtml();
        } else {
          const work = await resolveWorkDetails({
            rawSlug,
            query: parsed.query,
            type: parsed.type,
            year: parsed.year,
          });
          if (!work) {
            statusCode = 404;
            headHtml = buildNotFoundHeadHtml();
            bodyHtml = buildNotFoundBodyHtml();
          } else {
            const enriched = attachRelatedWorks(work);
            headHtml = buildWorkHeadHtml(enriched, BASE_URL);
            bodyHtml = buildWorkBodyHtml(enriched, BASE_URL);
          }
        }
      } else if (cleanPath === '/share') {
        const rawId = typeof req.query.id === 'string' ? req.query.id.trim() : '';
        const rawType =
          typeof req.query.type === 'string'
            ? req.query.type.trim().toLowerCase()
            : '';
        if (!isValidNumericId(rawId) || (rawType && !isValidMediaType(rawType))) {
          statusCode = 404;
          headHtml = buildNotFoundHeadHtml();
          bodyHtml = buildNotFoundBodyHtml();
        } else {
          const work = await resolveWorkDetails({
            type: rawType === 'tv' ? 'tv' : 'movie',
            id: rawId,
          });
          if (!work) {
            statusCode = 404;
            headHtml = buildNotFoundHeadHtml();
            bodyHtml = buildNotFoundBodyHtml();
          } else {
            // Canonical in buildWorkHeadHtml always points to /watch/{slug}
            const enriched = attachRelatedWorks(work);
            headHtml = buildWorkHeadHtml(enriched, BASE_URL);
            bodyHtml = buildWorkBodyHtml(enriched, BASE_URL);
          }
        }
      } else if (cleanPath === '/app') {
        headHtml = buildAppHeadHtml(BASE_URL);
        bodyHtml = buildAppBodyHtml();
      } else if (cleanPath === '/') {
        headHtml = buildHomeHeadHtml(BASE_URL);
        bodyHtml = buildHomeBodyHtml();
      } else {
        statusCode = 404;
        headHtml = buildNotFoundHeadHtml();
        bodyHtml = buildNotFoundBodyHtml();
      }
    } catch {
      statusCode = 404;
      headHtml = buildNotFoundHeadHtml();
      bodyHtml = buildNotFoundBodyHtml();
    }

    const robotsHeader =
      statusCode === 200 ? ROBOTS_INDEX_DIRECTIVE : ROBOTS_NOINDEX_DIRECTIVE;
    const injected = injectSeoIntoHtml(templateHtml, headHtml, bodyHtml);
    const finalHtml = await renderHtmlTemplate(req, injected);

    res.status(statusCode).set({
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': robotsHeader,
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(finalHtml);
  };

  app.get('/watch/*', serveHtmlWithSeo);
  app.get('/share', serveHtmlWithSeo);
  app.get('/app', serveHtmlWithSeo);
  app.get('/', serveHtmlWithSeo);

  if (viteServer) {
    app.use(viteServer.middlewares);
  }

  app.get('*', serveHtmlWithSeo);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    // Warm sitemap asynchronously in the background without blocking boot
    syncDynamicSitemapFromTmdb().catch(() => undefined);
  });
}

startServer();
