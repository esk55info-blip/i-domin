export interface CfKvNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface CfAssetsBinding {
  fetch(input: Request | string): Promise<Response>;
}

export interface CfEnv {
  ASSETS: CfAssetsBinding;
  SITE_URL?: string;
  TMDB_API_KEY?: string;
  TMDB_READ_ACCESS_TOKEN?: string;
  SEO_KV?: CfKvNamespace;
}

export interface CfContext<Params = Record<string, string | string[] | undefined>> {
  request: Request;
  env: CfEnv;
  params: Params;
  waitUntil(promise: Promise<unknown>): void;
}
