const BASE = import.meta.env.VITE_API_URL || '/api';

export const getToken = () => localStorage.getItem('nf_token');
export const setToken = (t) =>
  t ? localStorage.setItem('nf_token', t) : localStorage.removeItem('nf_token');

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}