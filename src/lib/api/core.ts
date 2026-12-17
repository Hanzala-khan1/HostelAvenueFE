import { ApiError } from './errors';

export type Query = Record<string, string | number | boolean | undefined | null>;

export function buildUrl(baseUrl: string, path: string, query?: Query): string {
  const url = new URL(baseUrl + path);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

/** fetch → JSON, or throw ApiError. Shared by the browser and the server client. */
export async function request<T>(url: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new ApiError(0, null, 'Network error');
  }
  if (response.status === 204) return undefined as T;

  const text = await response.text();
  const body: unknown = text ? safeJson(text) : null;
  if (!response.ok) {
    throw new ApiError(
      response.status,
      body as ConstructorParameters<typeof ApiError>[1],
      response.statusText,
    );
  }
  return body as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
