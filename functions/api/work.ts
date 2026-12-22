import { isValidMediaType, isValidNumericId } from '../../seo.ts';
import { resolveWorkDetails } from '../_shared/tmdb.ts';
import type { CfContext } from '../_shared/types.ts';

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control':
        status === 200 ? 'public, max-age=300, s-maxage=3600' : 'no-store',
    },
  });
}

export async function onRequestGet(ctx: CfContext): Promise<Response> {
  const url = new URL(ctx.request.url);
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
      const work = await resolveWorkDetails(ctx, {
        query: rawQuery,
        type: validType,
        year: validYear,
      });
      if (!work) {
        return jsonResponse({ error: 'Work not found', notFound: true }, 404);
      }
      return jsonResponse(work, 200);
    } catch {
      return jsonResponse({ error: 'Failed to resolve work by query' }, 502);
    }
  }

  if (!isValidNumericId(rawId)) {
    return jsonResponse({ error: 'Invalid type, id, or query' }, 400);
  }

  try {
    const work = await resolveWorkDetails(ctx, {
      type: validType || 'movie',
      id: rawId,
    });
    if (!work) {
      return jsonResponse({ error: 'Work not found', notFound: true }, 404);
    }
    return jsonResponse(work, 200);
  } catch {
    return jsonResponse({ error: 'Failed to fetch work details' }, 502);
  }
}
