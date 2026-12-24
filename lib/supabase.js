// Helper Supabase REST API (tanpa SDK)
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || '';

async function supabaseFetch(path, options = {}) {
  const url = `${SUPABASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { ok: res.ok, status: res.status, data };
}

async function insertSubmission(payload) {
  return supabaseFetch('/rest/v1/iq_submissions', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(payload)
  });
}

async function updateSubmission(id, payload) {
  return supabaseFetch(`/rest/v1/iq_submissions?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify(payload)
  });
}

async function listSubmissions(limit = 50) {
  return supabaseFetch(
    `/rest/v1/iq_submissions?select=*&order=created_at.desc&limit=${limit}`
  );
}

module.exports = { insertSubmission, updateSubmission, listSubmissions, supabaseFetch };
