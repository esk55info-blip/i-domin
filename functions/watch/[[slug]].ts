import {
  buildNotFoundBodyHtml,
  buildNotFoundHeadHtml,
  buildWorkBodyHtml,
  buildWorkHeadHtml,
} from '../../seo.ts';
import {
  getBaseUrl,
  parseWatchSlug,
  resolveWorkDetails,
  serveAssetHtmlWithSeo,
} from '../_shared/tmdb.ts';
import type { CfContext } from '../_shared/types.ts';

export async function onRequest(
  ctx: CfContext<{ slug?: string | string[] }>,
): Promise<Response> {
  const baseUrl = getBaseUrl(ctx.env);
  const rawParam = Array.isArray(ctx.params.slug)
    ? ctx.params.slug.join('/')
    : ctx.params.slug || '';

  const parsed = parseWatchSlug(rawParam);
  if (!parsed.valid) {
    return serveAssetHtmlWithSeo(ctx, {
      statusCode: 404,
      headHtml: buildNotFoundHeadHtml(),
      bodyHtml: buildNotFoundBodyHtml(),
    });
  }

  try {
    const work = await resolveWorkDetails(ctx, {
      query: parsed.query,
      type: parsed.type,
      year: parsed.year,
    });
    if (!work) {
      return serveAssetHtmlWithSeo(ctx, {
        statusCode: 404,
        headHtml: buildNotFoundHeadHtml(),
        bodyHtml: buildNotFoundBodyHtml(),
      });
    }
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
