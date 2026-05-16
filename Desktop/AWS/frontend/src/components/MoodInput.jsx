import React, { useCallback } from 'react';
import { useVoiceInput } from '../hooks/useVoiceInput';

export default function MoodInput({ value, onChange, onSubmit, loading, error }) {
  const handleTranscript = useCallback(
    (transcript) => onChange(transcript),
    [onChange]
  );

  const { listening, supported, toggleListening } = useVoiceInput(handleTranscript);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="mood-input-container">
      <div className="input-row">
        <textarea
          className={`mood-textarea${error ? ' input-error' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="How are you feeling today?"
          maxLength={1000}
          rows={3}
          aria-label="Describe your mood"
          aria-describedby={error ? 'mood-error' : undefined}
          disabled={loading}
        />
        {supported && (
          <button
            type="button"
            className={`voice-btn${listening ? ' listening' : ''}`}
            onClick={toggleListening}
            aria-label={listening ? 'Stop recording' : 'Start voice input'}
            title={listening ? 'Stop recording' : 'Start voice input'}
            disabled={loading}
          >
            {listening ? '⏹️' : '🎤'}
          </button>
        )}
      </div>

      {error && (
        <p id="mood-error" className="validation-error" role="alert">
          {error}
        </p>
      )}

      <button
        className="analyze-btn"
        onClick={onSubmit}
        disabled={loading}
        aria-busy={loading}
      >
        {loading ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Analyzing…
          </>
        ) : (
          'Analyze My Mood'
        )}
      </button>
    </div>
  );
}
