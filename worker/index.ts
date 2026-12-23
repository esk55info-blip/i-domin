import * as indexFn from '../functions/index.ts';
import * as appFn from '../functions/app.ts';
import * as shareFn from '../functions/share.ts';
import * as robotsFn from '../functions/robots.txt.ts';
import * as sitemapFn from '../functions/sitemap.xml.ts';
import * as workApiFn from '../functions/api/work.ts';
import * as watchFn from '../functions/watch/[[slug]].ts';

interface Env {
  ASSETS: {
    fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
  };
  [key: string]: any;
}

interface WorkerCtx {
  waitUntil(promise: Promise<any>): void;
  passThroughOnException(): void;
}

type PagesModule = {
  onRequest?: (context: any) => Promise<Response> | Response;
  onRequestGet?: (context: any) => Promise<Response> | Response;
  onRequestHead?: (context: any) => Promise<Response> | Response;
  onRequestPost?: (context: any) => Promise<Response> | Response;
  onRequestOptions?: (context: any) => Promise<Response> | Response;
};

const STATIC_EXT =
  /\.(?:js|mjs|css|map|jpg|jpeg|png|gif|webp|avif|svg|ico|woff|woff2|ttf|eot|json|webmanifest)$/i;

function wrapEnv(env: Env, origin: string): Env {
  return {
    ...env,
    ASSETS: {
      fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
        const req =
          input instanceof Request
            ? input
            : new Request(
                typeof input === 'string' && input.startsWith('/')
                  ? `${origin}${input}`
                  : input,
                init
              );

        const res = await env.ASSETS.fetch(req);
        if (res.status >= 300 && res.status < 400) {
          const location = res.headers.get('Location');
          if (location) {
            const target = new URL(location, origin);
            if (target.origin === origin) {
              return env.ASSETS.fetch(new Request(target, { method: 'GET' }));
            }
          }
        }
        return res;
      },
    },
  };
}

async function runHandler(
  mod: PagesModule,
  request: Request,
  env: Env,
  ctx: WorkerCtx,
  params: Record<string, string | string[]> = {}
): Promise<Response> {
  const method = request.method.toUpperCase();
  const handler =
    (method === 'GET' && mod.onRequestGet) ||
    (method === 'HEAD' && (mod.onRequestHead || mod.onRequestGet)) ||
    (method === 'POST' && mod.onRequestPost) ||
    (method === 'OPTIONS' && mod.onRequestOptions) ||
    mod.onRequest;

  if (!handler) {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const context = {
    request,
    env,
    params,
    data: {},
    functionPath: new URL(request.url).pathname,
    waitUntil: (p: Promise<any>) => ctx.waitUntil(p),
    passThroughOnException: () => ctx.passThroughOnException(),
    next: (input?: Request | string, init?: RequestInit) => {
      if (input) {
        const req =
          typeof input === 'string'
            ? new Request(new URL(input, request.url), init)
            : input;
        return env.ASSETS.fetch(req);
      }
      return env.ASSETS.fetch(new Request(new URL('/', request.url), { method: 'GET' }));
    },
  };

  const res = await handler(context);
  if (method === 'HEAD' && !mod.onRequestHead) {
    return new Response(null, {
      status: res.status,
      statusText: res.statusText,
      headers: res.headers,
    });
  }
  return res;
}

export default {
  async fetch(request: Request, env: Env, ctx: WorkerCtx): Promise<Response> {
    const url = new URL(request.url);
    const { pathname, origin } = url;
    const wrappedEnv = wrapEnv(env, origin);

    if (pathname === '/robots.txt') {
      return runHandler(robotsFn, request, wrappedEnv, ctx);
    }
    if (pathname === '/sitemap.xml') {
      return runHandler(sitemapFn, request, wrappedEnv, ctx);
    }
    if (pathname === '/api/work') {
      return runHandler(workApiFn, request, wrappedEnv, ctx);
    }
    if (pathname === '/share' || pathname === '/share/') {
      return runHandler(shareFn, request, wrappedEnv, ctx);
    }
    if (pathname === '/app' || pathname === '/app/') {
      return runHandler(appFn, request, wrappedEnv, ctx);
    }
    if (pathname === '/') {
      return runHandler(indexFn, request, wrappedEnv, ctx);
    }
    if (pathname === '/watch' || pathname.startsWith('/watch/')) {
      const rest = pathname === '/watch' ? '' : pathname.slice('/watch/'.length);
      const slugParts = rest.split('/').filter(Boolean);
      return runHandler(watchFn, request, wrappedEnv, ctx, { slug: slugParts });
    }
    if (pathname.startsWith('/assets/') || STATIC_EXT.test(pathname)) {
      return wrappedEnv.ASSETS.fetch(request);
    }

    return wrappedEnv.ASSETS.fetch(request);
  },
};
