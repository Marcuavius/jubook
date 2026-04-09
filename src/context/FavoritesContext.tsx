import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Book } from '../types';

const STORAGE_KEY = '@jubook_favorites';

interface FavoritesContextType {
  favorites: Book[];
  isFavorite: (bookId: string) => boolean;
  toggleFavorite: (book: Book) => void;
  toastMessage: string | null;
}

const FavoritesContext = createContext<FavoritesContextType>({
  favorites: [],
  isFavorite: () => false,
  toggleFavorite: () => {},
  toastMessage: null,
});

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<Book[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => {
        if (json) setFavorites(JSON.parse(json));
      })
      .catch(() => {});
  }, []);

  const showToast = useCallback((msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMessage(msg);
    toastTimer.current = setTimeout(() => setToastMessage(null), 2200);
  }, []);

  const toggleFavorite = useCallback(
    (book: Book) => {
      setFavorites((prev) => {
        const exists = prev.some((b) => b.id === book.id);
        const next = exists ? prev.filter((b) => b.id !== book.id) : [...prev, book];
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
        showToast(exists ? 'Removed from your shelf' : 'Added to your shelf');
        return next;
      });
    },
    [showToast],
  );

  const isFavorite = useCallback(
    (bookId: string) => favorites.some((b) => b.id === bookId),
    [favorites],
  );

  return (
    <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite, toastMessage }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
