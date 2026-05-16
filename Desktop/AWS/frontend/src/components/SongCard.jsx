import React from 'react';

export default function SongCard({
  title,
  artist,
  album,
  url,
  cover,
  isFavorited = false,
  onToggleFavorite,
}) {
  const song = { title, artist, album, url, cover };

  const heartButton = onToggleFavorite ? (
    <button
      className={`heart-btn${isFavorited ? ' active' : ''}`}
      onClick={e => {
        e.preventDefault();
        e.stopPropagation();
        onToggleFavorite(song);
      }}
      aria-label={isFavorited ? `Remove ${title} from favorites` : `Add ${title} to favorites`}
    >
      {isFavorited ? '♥' : '♡'}
    </button>
  ) : null;

  const content = (
    <div className="song-card">
      <div className="song-cover">
        {cover ? (
          <img src={cover} alt={`${title} album art`} loading="lazy" />
        ) : (
          <span className="song-cover-placeholder" aria-hidden="true">🎵</span>
        )}
      </div>
      <div className="song-info">
        <p className="song-title">{title}</p>
        <p className="song-artist">{artist}</p>
        {album && <p className="song-album">{album}</p>}
      </div>
      {url && <span className="song-link-icon" aria-hidden="true">↗</span>}
      {heartButton}
    </div>
  );

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="song-card-link"
        aria-label={`Open ${title} by ${artist} on Spotify`}
      >
        {content}
      </a>
    );
  }

  return <div className="song-card-link">{content}</div>;
}
