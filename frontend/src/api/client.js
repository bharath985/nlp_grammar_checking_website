export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
export const MAX_TEXT_LENGTH = 50000;

function formatFriendlyError(status, detail) {
  if (status === 413 || (typeof detail === 'string' && detail.toLowerCase().includes('50000'))) {
    return `Your text is too long. Please keep inputs under ${MAX_TEXT_LENGTH.toLocaleString()} characters.`;
  }
  if (status === 422) {
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail[0]?.msg) {
      const msg = detail[0].msg;
      if (msg.toLowerCase().includes('at most 50000')) {
        return `Your text is too long. Please keep it under ${MAX_TEXT_LENGTH.toLocaleString()} characters.`;
      }
      return msg.replace(/^Value error,\s*/i, '');
    }
    return 'Please check your input text and try again.';
  }
  if (status >= 500) {
    return 'The backend encountered an unexpected error while processing your text. Please try again.';
  }
  return typeof detail === 'string' ? detail : `Request failed (${status}).`;
}

async function postJson(path, body) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      'Cannot connect to the backend server at http://localhost:8000. Please make sure the FastAPI server is running.'
    );
  }

  if (!response.ok) {
    let detail = null;
    try {
      const err = await response.json();
      detail = err.detail;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(formatFriendlyError(response.status, detail));
  }

  return response.json();
}

export async function fetchHealth() {
  let response;
  try {
    response = await fetch(`${API_BASE}/health`);
  } catch {
    throw new Error('Backend server is not reachable.');
  }
  if (!response.ok) {
    throw new Error('Backend unavailable');
  }
  return response.json();
}

export function checkGrammar({ text }) {
  return postJson('/grammar', { text });
}

export function summarizeText({ text, length = 'medium' }) {
  return postJson('/summarize', { text, length });
}

export function compareSimilarity({ text1, text2 }) {
  return postJson('/similarity', { text1, text2 });
}
