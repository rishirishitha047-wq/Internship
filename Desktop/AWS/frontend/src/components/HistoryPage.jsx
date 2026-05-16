import React, { useState, useEffect } from 'react';
import { getHistory, clearHistory } from '../services/api';

const EMOTION_EMOJI = {
  Happy: '😊',
  Sad: '😢',
  Angry: '😠',
  Relaxed: '😌',
  Neutral: '😐',
};

const FILTERS = ['All', 'Happy', 'Sad', 'Angry', 'Relaxed', 'Neutral'];

export default function HistoryPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterEmotion, setFilterEmotion] = useState(null);

  const fetchHistory = () => {
    setLoading(true);
    setError('');
    getHistory()
      .then(data => setEntries(data || []))
      .catch(err => setError(err.message || 'Failed to load history.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleClear = async () => {
    if (!window.confirm('Clear all history? This cannot be undone.')) return;
    try {
      await clearHistory();
      setEntries([]);
    } catch (err) {
      setError(err.message || 'Failed to clear history.');
    }
  };

  const filtered =
    filterEmotion ? entries.filter(e => e.emotion === filterEmotion) : entries;

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Listening History</h2>
        {entries.length > 0 && (
          <button className="clear-btn" onClick={handleClear}>
            🗑 Clear History
          </button>
        )}
      </div>

      <div className="filter-pills">
        {FILTERS.map(f => (
          <button
            key={f}
            className={`filter-pill${(f === 'All' ? !filterEmotion : filterEmotion === f) ? ' active' : ''}`}
            onClick={() => setFilterEmotion(f === 'All' ? null : f)}
          >
            {f !== 'All' && EMOTION_EMOJI[f]} {f}
          </button>
        ))}
      </div>

      {loading && (
        <div className="loading-state">
          <span className="spinner" /> Loading history…
        </div>
      )}

      {error && !loading && (
        <div className="server-error" role="alert">
          <span>{error}</span>
          <button className="dismiss-btn" onClick={fetchHistory}>Retry</button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="empty-state">
          <span aria-hidden="true">📜</span>
          <p>{entries.length === 0 ? 'No history yet. Analyze a mood to get started!' : 'No entries match this filter.'}</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <ul className="history-list">
          {filtered.map(entry => (
            <li key={entry.id} className="history-item">
              <div className="history-emotion">
                {EMOTION_EMOJI[entry.emotion] || '🎵'} {entry.emotion}
              </div>
              <div className="history-song">
                <span className="history-title">{entry.song_title}</span>
                <span className="history-artist">{entry.artist}</span>
              </div>
              <div className="history-time">
                {new Date(entry.timestamp).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
