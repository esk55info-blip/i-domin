import {
  buildNotFoundBodyHtml,
  buildNotFoundHeadHtml,
  buildWorkBodyHtml,
  buildWorkHeadHtml,
  isValidMediaType,
  isValidNumericId,
} from '../seo.ts';
import {
  getBaseUrl,
  resolveWorkDetails,
  serveAssetHtmlWithSeo,
} from './_shared/tmdb.ts';
import type { CfContext } from './_shared/types.ts';

export async function onRequest(ctx: CfContext): Promise<Response> {
  const url = new URL(ctx.request.url);
  const rawId = (url.searchParams.get('id') || '').trim();
  const rawType = (url.searchParams.get('type') || '').trim().toLowerCase();

  if (!isValidNumericId(rawId) || (rawType && !isValidMediaType(rawType))) {
    return serveAssetHtmlWithSeo(ctx, {
      statusCode: 404,
      headHtml: buildNotFoundHeadHtml(),
      bodyHtml: buildNotFoundBodyHtml(),
    });
  }

  try {
    const work = await resolveWorkDetails(ctx, {
      type: rawType === 'tv' ? 'tv' : 'movie',
      id: rawId,
    });
    if (!work) {
      return serveAssetHtmlWithSeo(ctx, {
        statusCode: 404,
        headHtml: buildNotFoundHeadHtml(),
        bodyHtml: buildNotFoundBodyHtml(),
      });
    }
    const baseUrl = getBaseUrl(ctx.env);
    return serveAssetHtmlWithSeo(ctx, {
      statusCode: 200,
      headHtml: buildWorkHeadHtml(work, baseUrl),
      bodyHtml: buildWorkBodyHtml(work, baseUrl),
    });
  } catch {
    return serveAssetHtmlWithSeo(ctx, {
      statusCode: 404,
      headHtml: buildNotFoundHeadHtml(),
      bodyHtml: buildNotFoundBodyHtml(),
    });
  }
}
