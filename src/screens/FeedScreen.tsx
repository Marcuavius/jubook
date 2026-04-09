import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFavorites } from '../context/FavoritesContext';
import { Book, RootStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

type ContentType = 'Movies' | 'Videos' | 'Articles';

interface FeedItem {
  id: string;
  book: Book;
  type: ContentType;
  label: string;
  sub: string;
}

const TYPE_ICON: Record<ContentType, keyof typeof Ionicons.glyphMap> = {
  Movies: 'film-outline',
  Videos: 'play-circle-outline',
  Articles: 'newspaper-outline',
};

const TYPE_COLOR: Record<ContentType, string> = {
  Movies: '#F06543',
  Videos: '#4A8FA8',
  Articles: '#7B5EA7',
};

function buildFeedItems(books: Book[]): FeedItem[] {
  const items: FeedItem[] = [];
  books.forEach((book) => {
    const movieItems: { label: string; sub: string }[] = [
      { label: 'Film adaptation', sub: `A movie based on "${book.title}"` },
      { label: "Director's cut", sub: 'Extended version with bonus scenes' },
      { label: 'Related film', sub: 'Same genre and mood' },
    ];
    const videoItems: { label: string; sub: string }[] = [
      { label: 'Author interview', sub: `The author discusses "${book.title}"` },
      { label: 'Book summary', sub: '10-minute animated overview' },
      { label: 'Reading vlog', sub: 'Readers share their reactions' },
    ];
    const articleItems: { label: string; sub: string }[] = [
      { label: 'Review', sub: `Critics weigh in on "${book.title}"` },
      { label: 'Deep dive essay', sub: 'Themes and symbolism explored' },
      { label: 'Reader discussion', sub: 'Community analysis and theories' },
    ];

    const allContent: { type: ContentType; label: string; sub: string }[] = [
      ...movieItems.map((i) => ({ type: 'Movies' as ContentType, ...i })),
      ...videoItems.map((i) => ({ type: 'Videos' as ContentType, ...i })),
      ...articleItems.map((i) => ({ type: 'Articles' as ContentType, ...i })),
    ];

    allContent.forEach((content, idx) => {
      items.push({
        id: `${book.id}-${content.type}-${idx}`,
        book,
        type: content.type,
        label: content.label,
        sub: content.sub,
      });
    });
  });
  return items;
}

export default function FeedScreen() {
  const navigation = useNavigation<NavProp>();
  const { favorites } = useFavorites();
  const feedItems = buildFeedItems(favorites);

  function openBook(book: Book) {
    navigation.navigate('BookDetail', { book });
  }

  if (favorites.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8F7F4" />
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Your Feed</Text>
          <Text style={styles.screenSub}>Content based on your shelf</Text>
        </View>
        <View style={styles.emptyState}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="newspaper-outline" size={32} color="#AAAAAA" />
          </View>
          <Text style={styles.emptyTitle}>Nothing here yet</Text>
          <Text style={styles.emptyBody}>
            Save books to your shelf and we'll curate movies, videos, and articles for you
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F4" />
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Your Feed</Text>
        <Text style={styles.screenSub}>{feedItems.length} items from {favorites.length} {favorites.length === 1 ? 'book' : 'books'}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {feedItems.map((item) => {
          const color = TYPE_COLOR[item.type];
          const icon = TYPE_ICON[item.type];
          return (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              onPress={() => openBook(item.book)}
              activeOpacity={0.85}
            >
              {/* Book thumbnail */}
              <View style={styles.thumbWrap}>
                {item.book.coverImage ? (
                  <Image
                    source={{ uri: item.book.coverImage }}
                    style={styles.thumb}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.thumb, styles.thumbPlaceholder, { backgroundColor: item.book.coverColor }]}>
                    <Text style={styles.thumbInitial}>{item.book.title.charAt(0)}</Text>
                  </View>
                )}
              </View>

              {/* Content info */}
              <View style={styles.cardBody}>
                <View style={styles.typeBadge}>
                  <Ionicons name={icon} size={11} color={color} />
                  <Text style={[styles.typeLabel, { color }]}>{item.type}</Text>
                </View>
                <Text style={styles.label} numberOfLines={1}>{item.label}</Text>
                <Text style={styles.sub} numberOfLines={2}>{item.sub}</Text>
                <Text style={styles.bookTitle} numberOfLines={1}>{item.book.title}</Text>
              </View>

              {/* Lock */}
              <View style={styles.lockWrap}>
                <Ionicons name="lock-closed-outline" size={14} color="#CCCCCC" />
              </View>
            </TouchableOpacity>
          );
        })}
        <Text style={styles.comingSoon}>Content integrations coming soon</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F7F4',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
  },
  screenTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.5,
  },
  screenSub: {
    fontSize: 14,
    color: '#AAAAAA',
    marginTop: 4,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 48,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F0EEEA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  thumbWrap: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  thumb: {
    width: 56,
    height: 80,
  },
  thumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbInitial: {
    fontSize: 22,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.35)',
  },
  cardBody: {
    flex: 1,
    gap: 3,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  typeLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  sub: {
    fontSize: 12,
    color: '#6B6B6B',
    lineHeight: 17,
  },
  bookTitle: {
    fontSize: 11,
    color: '#AAAAAA',
    marginTop: 2,
    fontStyle: 'italic',
  },
  lockWrap: {
    paddingLeft: 4,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    gap: 12,
    marginTop: -80,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 14,
    color: '#AAAAAA',
    textAlign: 'center',
    lineHeight: 21,
  },
  comingSoon: {
    textAlign: 'center',
    fontSize: 12,
    color: '#CCCCCC',
    marginTop: 8,
  },
});
