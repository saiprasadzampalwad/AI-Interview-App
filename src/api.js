const API_BASE = '/api';

// Interviews CRUD
export async function getInterviews() {
  const response = await fetch(`${API_BASE}/interviews`);
  if (!response.ok) throw new Error('Failed to fetch interviews');
  return response.json();
}

export async function createInterview(interviewData) {
  const response = await fetch(`${API_BASE}/interviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(interviewData),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to create interview');
  }
  return response.json();
}

export async function getInterview(id) {
  const response = await fetch(`${API_BASE}/interviews/${id}`);
  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error('Failed to fetch interview');
  }
  return response.json();
}

export async function updateInterview(id, data) {
  const response = await fetch(`${API_BASE}/interviews/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to update interview');
  }
  return response.json();
}

export async function deleteInterview(id) {
  const response = await fetch(`${API_BASE}/interviews/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete interview');
  return response.json();
}

