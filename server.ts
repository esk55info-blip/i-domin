import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const TMDB_API_BASE = 'https://api.themoviedb.org/3';
const TMDB_WEB_BASE = 'https://www.themoviedb.org';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/w780';

interface WorkApiResponse {
  id: string;
  type: 'tv' | 'movie';
  title: string;
  englishTitle?: string;
  story: string;
  rating: string;
  year: string;
  genres: string[];
  poster?: string;
  backdrop?: string;
  source: 'tmdb-api' | 'tmdb-web' | 'fallback';
}

interface CacheEntry {
  data: WorkApiResponse;
  expiresAt: number;
}

const workCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_SIZE = 200;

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

function getCachedWork(key: string): WorkApiResponse | null {
  const entry = workCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    workCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCachedWork(key: string, data: WorkApiResponse): void {
  if (workCache.size >= MAX_CACHE_SIZE) {
    const oldestKey = workCache.keys().next().value;
    if (oldestKey) workCache.delete(oldestKey);
  }
  workCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

async function fetchFromTmdbApi(
  type: 'tv' | 'movie',
  id: string,
): Promise<WorkApiResponse | null> {
  const bearer = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  const apiKey = process.env.TMDB_API_KEY?.trim();

  if (!bearer && !apiKey) return null;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (bearer) {
    headers.Authorization = `Bearer ${bearer}`;
  }

  const buildUrl = (lang: string) => {
    const url = new URL(`${TMDB_API_BASE}/${type}/${id}`);
    url.searchParams.set('language', lang);
    if (!bearer && apiKey) {
      url.searchParams.set('api_key', apiKey);
    }
    return url.toString();
  };

  const resAr = await fetch(buildUrl('ar-SA'), {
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

  if (!story) {
    try {
      const resEn = await fetch(buildUrl('en-US'), {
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

  const rawDate =
    (type === 'tv' ? dataAr.first_air_date : dataAr.release_date) || '';
  const year = typeof rawDate === 'string' && rawDate.length >= 4 ? rawDate.slice(0, 4) : '';
  const voteAvg = typeof dataAr.vote_average === 'number' ? dataAr.vote_average : 0;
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

  return {
    id,
    type,
    title: title || `عمل رقم ${id}`,
    englishTitle: englishTitle && englishTitle !== title ? englishTitle : undefined,
    story:
      story ||
      'القصة الكاملة وتفاصيل الحلقات أو المشاهدة متوفرة مباشرة داخل تطبيق I CINEMA.',
    rating,
    year,
    genres,
    poster,
    backdrop,
    source: 'tmdb-api',
  };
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

  const yearMatch = htmlAr.match(/class="tag release_date">\s*\((\d{4})\)\s*<\/span>/i);
  const year = yearMatch?.[1] || '';

  const scoreMatch = htmlAr.match(/class="user_score_chart"[^>]*data-percent="(\d+(?:\.\d+)?)"/i);
  const scorePercent = scoreMatch ? Number(scoreMatch[1]) : 0;
  const rating = scorePercent > 0 ? (scorePercent / 10).toFixed(1) : '—';

  const genresBlockMatch = htmlAr.match(/<span class="genres">([\s\S]*?)<\/span>/i);
  const genres: string[] = [];
  if (genresBlockMatch?.[1]) {
    const linkRegex = /<a[^>]*>([^<]+)<\/a>/gi;
    let gMatch: RegExpExecArray | null;
    while ((gMatch = linkRegex.exec(genresBlockMatch[1])) !== null) {
      if (gMatch[1]) genres.push(decodeHtmlEntities(gMatch[1]));
    }
  }

  const poster = images.find((img) => img.includes('/t/p/w500/')) || images[0];
  const backdrop = images.find((img) => img.includes('/t/p/w780/')) || images[1];

  if (!title && !poster) return null;

  return {
    id,
    type,
    title: title || `عمل رقم ${id}`,
    story:
      story ||
      'القصة الكاملة وتفاصيل المشاهدة متوفرة مباشرة داخل تطبيق I CINEMA.',
    rating,
    year,
    genres,
    poster,
    backdrop,
    source: 'tmdb-web',
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/work', async (req: Request, res: Response) => {
    const rawType = typeof req.query.type === 'string' ? req.query.type.trim().toLowerCase() : 'movie';
    const type: 'tv' | 'movie' | null =
      rawType === 'tv' ? 'tv' : rawType === 'movie' ? 'movie' : null;
    const rawId = typeof req.query.id === 'string' ? req.query.id.trim() : '';

    if (!type || !/^\d{1,12}$/.test(rawId)) {
      res.status(400).json({ error: 'Invalid type or work id' });
      return;
    }

    const cacheKey = `${type}:${rawId}`;
    const cached = getCachedWork(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    try {
      const fromApi = await fetchFromTmdbApi(type, rawId);
      if (fromApi) {
        setCachedWork(cacheKey, fromApi);
        res.json(fromApi);
        return;
      }

      const fromWeb = await fetchFromTmdbWeb(type, rawId);
      if (fromWeb) {
        setCachedWork(cacheKey, fromWeb);
        res.json(fromWeb);
        return;
      }

      const fallback: WorkApiResponse = {
        id: rawId,
        type,
        title: type === 'tv' ? `مسلسل رقم ${rawId}` : `فيلم رقم ${rawId}`,
        story:
          'هذا العمل متاح للمشاهدة مباشرة عبر تطبيق I CINEMA بجودة عالية. انتقل للمشاهدة الآن أو قم بتحميل التطبيق.',
        rating: '—',
        year: '',
        genres: [],
        source: 'fallback',
      };
      res.json(fallback);
    } catch {
      res.status(502).json({
        id: rawId,
        type,
        title: type === 'tv' ? `مسلسل رقم ${rawId}` : `فيلم رقم ${rawId}`,
        story:
          'تعذر جلب التفاصيل حالياً، يمكنك الانتقال مباشرة إلى تطبيق I CINEMA أو تحميل التطبيق للمشاهدة.',
        rating: '—',
        year: '',
        genres: [],
        source: 'fallback',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
