const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:4000/api';

export async function generateYantra(payload) {
  const resp = await fetch(`${API_BASE}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(txt || 'API error');
  }
  return resp.json();
}
