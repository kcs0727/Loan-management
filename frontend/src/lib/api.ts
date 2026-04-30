const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api';

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => ({}))) as T & { message?: string };
  if (!response.ok) {
    throw new Error((payload as { message?: string }).message ?? 'Request failed');
  }
  return payload;
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    credentials: 'include',
    cache: 'no-store'
  });
  return parseResponse<T>(response);
}

export async function apiPost<T>(path: string, body?: BodyInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: 'POST',
    credentials: 'include',
    body,
    headers: body instanceof FormData ? undefined : { 'Content-Type': 'application/json' }
  });
  return parseResponse<T>(response);
}

export async function apiPatch<T>(path: string, body?: BodyInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: 'PATCH',
    credentials: 'include',
    body,
    headers: body instanceof FormData ? undefined : { 'Content-Type': 'application/json' }
  });
  return parseResponse<T>(response);
}
