import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { getAnalytics } from '../services/api';

const EMOTION_EMOJI = {
  Happy: '😊',
  Sad: '😢',
  Angry: '😠',
  Relaxed: '😌',
  Neutral: '😐',
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = () => {
    setLoading(true);
    setError('');
    getAnalytics()
      .then(data => setAnalytics(data))
      .catch(err => setError(err.message || 'Failed to load analytics.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <h2>Analytics</h2>
        <div className="loading-state">
          <span className="spinner" /> Loading analytics…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <h2>Analytics</h2>
        <div className="server-error" role="alert">
          <span>{error}</span>
          <button className="dismiss-btn" onClick={fetchAnalytics}>Retry</button>
        </div>
      </div>
    );
  }

  if (!analytics || analytics.total_plays === 0) {
    return (
      <div className="page-container">
        <h2>Analytics</h2>
        <div className="empty-state">
          <span aria-hidden="true">📊</span>
          <p>No data yet. Start listening to see your stats!</p>
        </div>
      </div>
    );
  }

  const chartData = Object.entries(analytics.emotion_distribution || {}).map(
    ([emotion, count]) => ({ emotion, count })
  );

  const topEmotion = analytics.most_frequent_emotion;

  return (
    <div className="page-container">
      <h2>Analytics</h2>

      <div className="analytics-stats">
        <div className="stat-card">
          <div className="stat-value">{analytics.total_plays}</div>
          <div className="stat-label">Total Plays</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {topEmotion ? `${EMOTION_EMOJI[topEmotion] || ''} ${topEmotion}` : '—'}
          </div>
          <div className="stat-label">Top Emotion</div>
        </div>
      </div>

      <div className="chart-container">
        <h3 className="chart-title">Emotion Distribution</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="emotion" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                borderRadius: 8,
                color: 'var(--text-primary)',
              }}
            />
            <Bar dataKey="count" fill="#7c3aed" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
