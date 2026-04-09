import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Book } from '../types';
import { useFavorites } from '../context/FavoritesContext';

interface BookCardProps {
  book: Book;
  onPress?: () => void;
}

export default function BookCard({ book, onPress }: BookCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(book.id);
  const rating = book.rating != null ? book.rating.toFixed(1) : null;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* Cover */}
      <View style={styles.coverWrapper}>
        {book.coverImage ? (
          <Image source={{ uri: book.coverImage }} style={styles.coverImage} resizeMode="cover" />
        ) : (
          <View style={[styles.coverPlaceholder, { backgroundColor: book.coverColor }]}>
            <Text style={styles.coverInitial}>{book.title.charAt(0)}</Text>
          </View>
        )}

        {/* Rating badge — only shown when the API provides a real rating */}
        {rating != null && (
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={10} color="#F06543" />
            <Text style={styles.ratingText}>{rating}</Text>
          </View>
        )}

        {/* Bookmark button */}
        <TouchableOpacity
          style={styles.heartBtn}
          onPress={() => toggleFavorite(book)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={favorited ? 'bookmark' : 'bookmark-outline'}
            size={16}
            color={favorited ? '#F06543' : '#FFFFFF'}
          />
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.author} numberOfLines={1}>{book.author}</Text>
        {book.categories && book.categories.length > 0 && (
          <View style={styles.genrePill}>
            <Text style={styles.genreText} numberOfLines={1}>{book.categories[0]}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 150,
    marginRight: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.09,
    shadowRadius: 10,
    elevation: 4,
  },
  coverWrapper: {
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: 180,
  },
  coverPlaceholder: {
    width: '100%',
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverInitial: {
    fontSize: 52,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.3)',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 14,
    padding: 5,
  },
  info: {
    padding: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 3,
    lineHeight: 18,
  },
  author: {
    fontSize: 12,
    color: '#6B6B6B',
    marginBottom: 8,
  },
  genrePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#F8F7F4',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  genreText: {
    fontSize: 10,
    color: '#AAAAAA',
    fontWeight: '500',
  },
});
