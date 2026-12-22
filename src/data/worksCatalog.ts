export type MediaType = 'tv' | 'movie';

export interface CastMember {
  name: string;
  character?: string;
  photo?: string;
}

export interface RelatedWorkItem {
  id: string;
  type: MediaType;
  title: string;
  slug: string;
  poster?: string;
  year?: string;
}

export interface ShareWorkData {
  id: string;
  type: MediaType;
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
  cast?: CastMember[];
  related?: RelatedWorkItem[];
  source?: 'tmdb-api' | 'tmdb-web';
}

const ROBOTS_INDEX =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const ROBOTS_NOINDEX = 'noindex, nofollow';

export type AppRoute =
  | { mode: 'home' }
  | { mode: 'app' }
  | {
      mode: 'share';
      type?: MediaType;
      id?: string;
      query?: string;
      year?: string;
      rawSlug?: string;
      overrides: Partial<ShareWorkData>;
      invalidRoute?: boolean;
    };

export function slugifyWorkTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function resolveAppRoute(
  pathname: string,
  searchString: string,
): AppRoute {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(searchString);
  const downloadParam = params.get('download');

  if (
    cleanPath === '/app' ||
    downloadParam === '1' ||
    downloadParam === 'true'
  ) {
    return { mode: 'app' };
  }

  if (cleanPath.startsWith('/watch/')) {
    const rawSlug = cleanPath.slice('/watch/'.length);
    let decoded = '';
    try {
      decoded = decodeURIComponent(rawSlug).trim();
    } catch {
      return { mode: 'share', overrides: {}, invalidRoute: true };
    }

    if (!decoded) {
      return { mode: 'share', overrides: {}, invalidRoute: true };
    }

    const fullMatch = decoded.match(/^(movie|tv)-(.+)-((?:19|20)\d{2})$/i);
    if (fullMatch) {
      return {
        mode: 'share',
        type: fullMatch[1].toLowerCase() as MediaType,
        query: fullMatch[2].replace(/[-_]+/g, ' ').trim(),
        year: fullMatch[3],
        rawSlug,
        overrides: {},
      };
    }

    const typeMatch = decoded.match(/^(movie|tv)-(.+)$/i);
    if (typeMatch) {
      return {
        mode: 'share',
        type: typeMatch[1].toLowerCase() as MediaType,
        query: typeMatch[2].replace(/[-_]+/g, ' ').trim(),
        rawSlug,
        overrides: {},
      };
    }

    return {
      mode: 'share',
      query: decoded.replace(/[-_]+/g, ' ').trim(),
      rawSlug,
      overrides: {},
    };
  }

  const rawId = (params.get('id') || params.get('work') || '').trim();
  const rawQuery = (params.get('q') || '').trim();
  const rawType = (params.get('type') || '').trim().toLowerCase();
  const rawYear = (params.get('year') || '').trim();

  const type: MediaType | undefined =
    rawType === 'tv' ? 'tv' : rawType === 'movie' ? 'movie' : undefined;
  const year = /^(?:19|20)\d{2}$/.test(rawYear) ? rawYear : undefined;

  if (cleanPath === '/share' || rawId || rawQuery) {
    if (!/^\d{1,12}$/.test(rawId) && !rawQuery) {
      return { mode: 'share', overrides: {}, invalidRoute: true };
    }

    const overrides: Partial<ShareWorkData> = {};
    const title = params.get('title')?.trim();
    const story = params.get('story')?.trim();
    const rating = params.get('rating')?.trim();
    const poster = params.get('poster')?.trim();

    if (title) overrides.title = title;
    if (story) overrides.story = story;
    if (rating) overrides.rating = rating;
    if (poster) overrides.poster = poster;
    if (year) overrides.year = year;

    return {
      mode: 'share',
      type,
      id: /^\d{1,12}$/.test(rawId) ? rawId : undefined,
      query: rawQuery || undefined,
      year,
      overrides,
    };
  }

  return { mode: 'home' };
}

export function buildAppDeepLink(type: MediaType, id: string): string {
  return `icinema://share?type=${type}&id=${encodeURIComponent(id)}`;
}

export function buildCanonicalWatchUrl(slug: string): string {
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://i-cinema.live';
  return `${origin}/watch/${encodeURIComponent(slug)}`;
}

export async function fetchShareWork(params: {
  type?: MediaType;
  id?: string;
  query?: string;
  year?: string;
  overrides?: Partial<ShareWorkData>;
}): Promise<{ work: ShareWorkData | null; notFound: boolean }> {
  const search = new URLSearchParams();
  if (params.id && /^\d{1,12}$/.test(params.id)) {
    search.set('type', params.type || 'movie');
    search.set('id', params.id);
  } else if (params.query?.trim()) {
    search.set('q', params.query.trim());
    if (params.type) search.set('type', params.type);
    if (params.year) search.set('year', params.year);
  } else {
    return { work: null, notFound: true };
  }

  const res = await fetch(`/api/work?${search.toString()}`);
  if (res.status === 404 || res.status === 400) {
    return { work: null, notFound: true };
  }
  if (!res.ok) {
    throw new Error('Failed to fetch work details');
  }

  const data = (await res.json()) as ShareWorkData;
  return {
    notFound: false,
    work: {
      ...data,
      title: params.overrides?.title || data.title,
      story: params.overrides?.story || data.story,
      rating: params.overrides?.rating || data.rating,
      poster: params.overrides?.poster || data.poster,
      year: params.overrides?.year || data.year,
    },
  };
}

function setOrCreateMeta(selector: string, attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setOrCreateCanonical(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyWorkDocumentSeo(work: ShareWorkData): void {
  if (typeof document === 'undefined') return;
  const typeEnglish = work.type === 'tv' ? 'Series' : 'Movie';
  const title = `I CINEMA | ${typeEnglish} - ${work.title} Watch - شاهد`;
  const desc =
    work.story.length > 158 ? `${work.story.slice(0, 155).trim()}...` : work.story;
  const canonicalUrl = buildCanonicalWatchUrl(work.slug);
  const ogImage = work.backdrop || work.poster || '';

  document.title = title;
  setOrCreateCanonical(canonicalUrl);
  setOrCreateMeta('meta[name="description"]', 'name', 'description', desc);
  setOrCreateMeta('meta[name="robots"]', 'name', 'robots', ROBOTS_INDEX);
  setOrCreateMeta('meta[name="googlebot"]', 'name', 'googlebot', ROBOTS_INDEX);
  setOrCreateMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setOrCreateMeta('meta[property="og:description"]', 'property', 'og:description', desc);
  setOrCreateMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setOrCreateMeta('meta[property="og:locale"]', 'property', 'og:locale', 'ar_AR');
  setOrCreateMeta(
    'meta[property="og:type"]',
    'property',
    'og:type',
    work.type === 'tv' ? 'video.tv_show' : 'video.movie',
  );
  if (ogImage) {
    setOrCreateMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setOrCreateMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);
  }
}

export function applyNotFoundDocumentSeo(): void {
  if (typeof document === 'undefined') return;
  document.title = 'I CINEMA | العمل غير موجود';
  setOrCreateMeta(
    'meta[name="description"]',
    'name',
    'description',
    'لم يتم العثور على الفيلم أو المسلسل المطلوب. تأكد من صحة الاسم أو الرابط.',
  );
  setOrCreateMeta('meta[name="robots"]', 'name', 'robots', ROBOTS_NOINDEX);
  setOrCreateMeta('meta[name="googlebot"]', 'name', 'googlebot', ROBOTS_NOINDEX);
}

export function applyStaticDocumentSeo(title: string, desc: string, pathName: string): void {
  if (typeof document === 'undefined') return;
  const origin = window.location.origin;
  const canonical = `${origin}${pathName}`;
  document.title = title;
  setOrCreateCanonical(canonical);
  setOrCreateMeta('meta[name="description"]', 'name', 'description', desc);
  setOrCreateMeta('meta[name="robots"]', 'name', 'robots', ROBOTS_INDEX);
  setOrCreateMeta('meta[name="googlebot"]', 'name', 'googlebot', ROBOTS_INDEX);
  setOrCreateMeta('meta[property="og:title"]', 'property', 'og:title', title);
  setOrCreateMeta('meta[property="og:description"]', 'property', 'og:description', desc);
  setOrCreateMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
}
