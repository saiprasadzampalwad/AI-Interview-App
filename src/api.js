const API_BASE = '/api';

export async function getInterviews(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${API_BASE}/interviews${query ? `?${query}` : ''}`);
  if (!res.ok) throw new Error('Failed to fetch interviews');
  return res.json();
}

export async function createInterview(data) {
  const res = await fetch(`${API_BASE}/interviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) { const err = await res.json(); throw new Error(err.error || 'Failed to create interview'); }
  return res.json();
}

export async function getInterview(id) {
  const res = await fetch(`${API_BASE}/interviews/${id}`);
  if (!res.ok) { if (res.status === 404) return null; throw new Error('Failed to fetch interview'); }
  return res.json();
}

export async function updateInterview(id, data) {
  const res = await fetch(`${API_BASE}/interviews/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) { const err = await res.json(); throw new Error(err.error || 'Failed to update interview'); }
  return res.json();
}

export async function deleteInterview(id) {
  const res = await fetch(`${API_BASE}/interviews/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete interview');
  return res.json();
}

export async function toggleFavourite(id) {
  const res = await fetch(`${API_BASE}/interviews/${id}/favourite`, { method: 'PATCH' });
  if (!res.ok) throw new Error('Failed to toggle favourite');
  return res.json();
}

export async function getStats() {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error('Failed to fetch stats');
  return res.json();
}
