import { useState, useEffect, useCallback } from 'react';
import { getFavorites, addFavorite, deleteFavorite } from '../services/api';

export function useFavorites() {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    getFavorites()
      .then(data => setFavorites(data || []))
      .catch(err => console.error('Failed to load favorites:', err));
  }, []);

  const isFavorited = useCallback(
    (title, artist) =>
      favorites.some(
        f => f.song_title === title && f.artist === artist
      ),
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (song, emotion) => {
      const existing = favorites.find(
        f => f.song_title === song.title && f.artist === song.artist
      );

      if (!existing) {
        // Optimistic add
        const optimistic = {
          id: `temp-${Date.now()}`,
          song_title: song.title,
          artist: song.artist,
          album: song.album || null,
          url: song.url || null,
          cover: song.cover || null,
          emotion,
        };
        setFavorites(prev => [optimistic, ...prev]);
        try {
          const created = await addFavorite({ ...song, emotion });
          setFavorites(prev =>
            prev.map(f => (f.id === optimistic.id ? created : f))
          );
        } catch (err) {
          console.error('Failed to add favorite:', err);
          setFavorites(prev => prev.filter(f => f.id !== optimistic.id));
        }
      } else {
        // Optimistic remove
        setFavorites(prev => prev.filter(f => f.id !== existing.id));
        try {
          await deleteFavorite(existing.id);
        } catch (err) {
          console.error('Failed to remove favorite:', err);
          setFavorites(prev => [existing, ...prev]);
        }
      }
    },
    [favorites]
  );

  return { favorites, isFavorited, toggleFavorite, setFavorites };
}
