import React from 'react';
import SongCard from './SongCard';

export default function FavoritesPage({ favorites = [], onUnfavorite }) {
  if (favorites.length === 0) {
    return (
      <div className="page-container">
        <h2>Favorites</h2>
        <div className="empty-state">
          <span aria-hidden="true">❤️</span>
          <p>No favorites yet. Tap the heart on any song to save it here!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h2>Favorites</h2>
      <div className="song-grid">
        {favorites.map(fav => (
          <SongCard
            key={fav.id}
            title={fav.song_title}
            artist={fav.artist}
            album={fav.album}
            url={fav.url}
            cover={fav.cover}
            isFavorited={true}
            onToggleFavorite={() => onUnfavorite(fav.id)}
          />
        ))}
      </div>
    </div>
  );
}
