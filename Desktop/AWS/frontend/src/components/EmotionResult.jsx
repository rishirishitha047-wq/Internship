import React from 'react';

const EMOJI_MAP = {
  Happy: '😊',
  Sad: '😢',
  Angry: '😠',
  Relaxed: '😌',
  Neutral: '😐',
};

const COLOR_MAP = {
  Happy: '#f9c74f',
  Sad: '#4cc9f0',
  Angry: '#f72585',
  Relaxed: '#80b918',
  Neutral: '#adb5bd',
};

export default function EmotionResult({ emotion, confidence }) {
  const emoji = EMOJI_MAP[emotion] || '🎵';
  const color = COLOR_MAP[emotion] || '#ffffff';
  const percent = Math.round(confidence * 100);

  return (
    <div className="emotion-result" style={{ '--emotion-color': color }}>
      <span className="emotion-emoji" aria-hidden="true">{emoji}</span>
      <div className="emotion-info">
        <h2 className="emotion-label">{emotion}</h2>
        <div className="confidence-bar-wrap" aria-label={`Confidence: ${percent}%`}>
          <div
            className="confidence-bar"
            style={{ width: `${percent}%`, background: color }}
          />
        </div>
        <p className="confidence-text">{percent}% confidence</p>
      </div>
    </div>
  );
}
