import { buildRobotsTxt } from '../seo.ts';
import { getBaseUrl } from './_shared/tmdb.ts';
import type { CfContext } from './_shared/types.ts';

export async function onRequest(ctx: CfContext): Promise<Response> {
  const body = buildRobotsTxt(getBaseUrl(ctx.env));
  const headers = {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'public, max-age=3600',
  };
  if (ctx.request.method === 'HEAD') {
    return new Response(null, { status: 200, headers });
  }
  return new Response(body, { status: 200, headers });
}
