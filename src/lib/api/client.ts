export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown) {
    const msg =
      typeof body === 'object' && body !== null && 'error' in body ? String((body as { error: unknown }).error) : `HTTP ${status}`;
    super(msg);
    this.status = status;
    this.body = body;
  }
}

const defaultBaseUrl = 'http://127.0.0.1:8787/api';

export function getApiBaseUrl() {
  const env = import.meta.env as unknown as { VITE_API_BASE_URL?: string };
  return env.VITE_API_BASE_URL || defaultBaseUrl;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    token?: string | null;
    body?: unknown;
    signal?: AbortSignal;
  } = {}
): Promise<T> {
  const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  let resp: Response;
  try {
    resp = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: options.signal
    });
  } catch (e) {
    const msg =
      e instanceof Error && e.message ? e.message : 'Failed to fetch';
    throw new Error(`无法连接本地后端（${getApiBaseUrl()}）。请确认后端已启动且未被防火墙拦截。原始错误：${msg}`);
  }

  const text = await resp.text();
  const data = text ? JSON.parse(text) : null;
  if (!resp.ok) {
    if (resp.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('vault:unauthorized'));
    }
    throw new ApiError(resp.status, data);
  }
  return data as T;
}

