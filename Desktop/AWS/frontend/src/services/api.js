const API_BASE = process.env.REACT_APP_API_URL || '';

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${url}`, options);
  } catch {
    throw new Error('Could not connect to the server. Please check your connection and try again.');
  }

  if (!response.ok) {
    let message = `Server error (${response.status})`;
    try {
      const body = await response.json();
      if (body.error) message = body.error;
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }

  // 204 No Content or DELETE responses may have no body
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  }
  return null;
}

/**
 * Sends mood text to the backend and returns { emotion, confidence, songs }.
 * Throws an Error with a user-readable message on failure.
 */
export async function analyzeEmotion(text) {
  return request('/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
}

// ── History ──────────────────────────────────────────────────────────────────

export async function addHistory(song_title, artist, emotion) {
  return request('/history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ song_title, artist, emotion }),
  });
}

export async function getHistory() {
  return request('/history');
}

export async function clearHistory() {
  return request('/history', { method: 'DELETE' });
}

// ── Favorites ─────────────────────────────────────────────────────────────────

export async function addFavorite(song) {
  const { title, artist, album, url, cover, emotion } = song;
  return request('/favorites', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ song_title: title, artist, album, url, cover, emotion }),
  });
}

export async function getFavorites() {
  return request('/favorites');
}

export async function deleteFavorite(id) {
  return request(`/favorites/${id}`, { method: 'DELETE' });
}

// ── Analytics ─────────────────────────────────────────────────────────────────

export async function getAnalytics() {
  return request('/analytics');
}
