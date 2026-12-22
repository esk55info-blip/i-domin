import { buildAppBodyHtml, buildAppHeadHtml } from '../seo.ts';
import { getBaseUrl, serveAssetHtmlWithSeo } from './_shared/tmdb.ts';
import type { CfContext } from './_shared/types.ts';

export async function onRequest(ctx: CfContext): Promise<Response> {
  const baseUrl = getBaseUrl(ctx.env);
  return serveAssetHtmlWithSeo(ctx, {
    statusCode: 200,
    headHtml: buildAppHeadHtml(baseUrl),
    bodyHtml: buildAppBodyHtml(),
  });
}
