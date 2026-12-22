export type MediaType = 'tv' | 'movie';

export interface ShareWorkData {
  id: string;
  type: MediaType;
  title: string;
  englishTitle?: string;
  story: string;
  rating: string;
  year: string;
  genres: string[];
  poster?: string;
  backdrop?: string;
  source?: 'tmdb-api' | 'tmdb-web' | 'fallback';
}

export type AppRoute =
  | { mode: 'home' }
  | { mode: 'app' }
  | {
      mode: 'share';
      type: MediaType;
      id: string;
      overrides: Partial<ShareWorkData>;
    };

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

  const rawId = (params.get('id') || params.get('work') || '').trim();
  const rawType = (params.get('type') || '').trim().toLowerCase();
  const type: MediaType = rawType === 'tv' ? 'tv' : 'movie';

  if (cleanPath === '/share' || rawId) {
    const overrides: Partial<ShareWorkData> = {};
    const title = params.get('title')?.trim();
    const story = params.get('story')?.trim();
    const rating = params.get('rating')?.trim();
    const poster = params.get('poster')?.trim();
    const year = params.get('year')?.trim();

    if (title) overrides.title = title;
    if (story) overrides.story = story;
    if (rating) overrides.rating = rating;
    if (poster) overrides.poster = poster;
    if (year) overrides.year = year;

    return {
      mode: 'share',
      type,
      id: rawId || '331693',
      overrides,
    };
  }

  return { mode: 'home' };
}

export function buildAppDeepLink(type: MediaType, id: string): string {
  return `icinema://share?type=${type}&id=${encodeURIComponent(id)}`;
}

export function buildShareUrl(type: MediaType, id: string): string {
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://i-cinema.live';
  const url = new URL('/share', origin);
  url.searchParams.set('type', type);
  url.searchParams.set('id', id);
  return url.toString();
}

export async function fetchShareWork(
  type: MediaType,
  id: string,
  overrides?: Partial<ShareWorkData>,
): Promise<ShareWorkData> {
  const cleanId = id.trim();
  if (!/^\d{1,12}$/.test(cleanId)) {
    return {
      id: cleanId,
      type,
      title: overrides?.title || (type === 'tv' ? 'مسلسل على I CINEMA' : 'فيلم على I CINEMA'),
      story:
        overrides?.story ||
        'هذا العمل متاح للمشاهدة مباشرة عبر تطبيق I CINEMA. انتقل للمشاهدة أو قم بتحميل التطبيق.',
      rating: overrides?.rating || '—',
      year: overrides?.year || '',
      genres: [],
      poster: overrides?.poster,
      source: 'fallback',
    };
  }

  const res = await fetch(
    `/api/work?type=${encodeURIComponent(type)}&id=${encodeURIComponent(cleanId)}`,
  );

  if (!res.ok) {
    throw new Error('Failed to fetch work details');
  }

  const data = (await res.json()) as ShareWorkData;
  return {
    ...data,
    title: overrides?.title || data.title,
    story: overrides?.story || data.story,
    rating: overrides?.rating || data.rating,
    poster: overrides?.poster || data.poster,
    year: overrides?.year || data.year,
  };
}
