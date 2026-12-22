import { buildSitemapXml } from '../seo.ts';
import { buildDynamicSitemapEntries } from './_shared/tmdb.ts';
import type { CfContext } from './_shared/types.ts';

export async function onRequest(ctx: CfContext): Promise<Response> {
  const entries = await buildDynamicSitemapEntries(ctx);
  const xml = buildSitemapXml(entries);
  const headers = {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'public, max-age=3600',
  };
  if (ctx.request.method === 'HEAD') {
    return new Response(null, { status: 200, headers });
  }
  return new Response(xml, { status: 200, headers });
}
