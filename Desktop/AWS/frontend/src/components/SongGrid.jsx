import React from 'react';
import SongCard from './SongCard';

export default function SongGrid({ songs, isFavorited, onToggleFavorite }) {
  if (!songs || songs.length === 0) return null;

  return (
    <section className="song-grid-section" aria-label="Recommended songs">
      <h3 className="songs-heading">Songs for your mood</h3>
      <div className="song-grid">
        {songs.map((song, i) => (
          <SongCard
            key={`${song.title}-${i}`}
            {...song}
            isFavorited={isFavorited ? isFavorited(song.title, song.artist) : false}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </section>
  );
}
