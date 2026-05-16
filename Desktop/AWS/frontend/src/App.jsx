/**
 * Emotion-Based Music Player — React Frontend
 * ============================================
 * Setup:
 *   1. cd frontend
 *   2. npm install
 *   3. npm start
 *
 * The app proxies /analyze to http://localhost:5000 (see package.json "proxy").
 * Make sure the backend is running before using the app.
 */

import React, { useState, useCallback } from 'react';
import { useTheme } from './hooks/useTheme';
import { useFavorites } from './hooks/useFavorites';
import { analyzeEmotion, addHistory, deleteFavorite } from './services/api';
import ThemeToggle from './components/ThemeToggle';
import Navigator from './components/Navigator';
import MoodInput from './components/MoodInput';
import EmotionResult from './components/EmotionResult';
import SongGrid from './components/SongGrid';
import HistoryPage from './components/HistoryPage';
import FavoritesPage from './components/FavoritesPage';
import AnalyticsPage from './components/AnalyticsPage';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { favorites, isFavorited, toggleFavorite, setFavorites } = useFavorites();

  const [activePage, setActivePage] = useState('home');
  const [moodText, setMoodText] = useState('');
  const [result, setResult] = useState(null);   // { emotion, confidence, songs }
  const [loading, setLoading] = useState(false);
  const [inputError, setInputError] = useState('');
  const [serverError, setServerError] = useState('');

  const handleAnalyze = useCallback(async () => {
    setInputError('');
    setServerError('');

    if (!moodText.trim()) {
      setInputError('Please describe how you are feeling before analyzing.');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const data = await analyzeEmotion(moodText.trim());
      setResult(data);

      // Auto-record each song to history (silent failures)
      data.songs.forEach(song => {
        addHistory(song.title, song.artist, data.emotion).catch(e =>
          console.error('History record failed:', e)
        );
      });
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [moodText]);

  const handleDismissError = () => {
    setServerError('');
    setInputError('');
  };

  const handleUnfavorite = useCallback(
    async id => {
      const prev = favorites.find(f => f.id === id);
      setFavorites(fs => fs.filter(f => f.id !== id));
      try {
        await deleteFavorite(id);
      } catch (err) {
        console.error('Failed to remove favorite:', err);
        if (prev) setFavorites(fs => [prev, ...fs]);
      }
    },
    [favorites, setFavorites]
  );

  const handleToggleFavorite = useCallback(
    (song) => {
      if (result) {
        toggleFavorite(song, result.emotion);
      }
    },
    [result, toggleFavorite]
  );

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon" aria-hidden="true">🎵</span>
            <h1 className="logo-text">Emotion Music Player</h1>
          </div>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <Navigator activePage={activePage} onNavigate={setActivePage} />

      <main className="app-main">
        {activePage === 'home' && (
          <>
            <section className="hero">
              <p className="hero-subtitle">Tell us how you feel — we'll find the perfect soundtrack.</p>
            </section>

            <MoodInput
              value={moodText}
              onChange={setMoodText}
              onSubmit={handleAnalyze}
              loading={loading}
              error={inputError}
            />

            {serverError && (
              <div className="server-error" role="alert">
                <span>{serverError}</span>
                <button
                  className="dismiss-btn"
                  onClick={handleDismissError}
                  aria-label="Dismiss error"
                >
                  ✕
                </button>
              </div>
            )}

            {result && (
              <div className="results-section">
                <EmotionResult emotion={result.emotion} confidence={result.confidence} />
                <SongGrid
                  songs={result.songs}
                  isFavorited={isFavorited}
                  onToggleFavorite={handleToggleFavorite}
                />
              </div>
            )}
          </>
        )}

        {activePage === 'history' && <HistoryPage />}

        {activePage === 'favorites' && (
          <FavoritesPage favorites={favorites} onUnfavorite={handleUnfavorite} />
        )}

        {activePage === 'analytics' && <AnalyticsPage />}
      </main>

      <footer className="app-footer">
        <p>Powered by NLP · Built with React &amp; Flask</p>
      </footer>
    </div>
  );
}
