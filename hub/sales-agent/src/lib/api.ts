const DEFAULT_API = import.meta.env.DEV
  ? 'http://localhost:4003'
  : 'https://sales-agent-api-usdl.onrender.com';

const BASE = (import.meta.env.VITE_API_URL ?? DEFAULT_API).replace(/\/$/, '');

function request(path: string, init: RequestInit | undefined, apiKey: string | null): Promise<Response> {
  return fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { 'x-api-key': apiKey } : {}),
      ...init?.headers,
    },
  });
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let res = await request(path, init, localStorage.getItem('agent_api_key'));
  if (res.status === 401) {
    const key = window.prompt('API key:');
    if (key) {
      localStorage.setItem('agent_api_key', key);
      res = await request(path, init, key);
    }
  }
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}
