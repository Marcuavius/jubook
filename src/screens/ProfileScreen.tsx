import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFavorites } from '../context/FavoritesContext';
import { Book, RootStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const SIDE_PAD = 20;
const SHELF_GAP = 12;
const SHELF_COLS = 3;
const SHELF_CARD_W =
  (Dimensions.get('window').width - SIDE_PAD * 2 - SHELF_GAP * (SHELF_COLS - 1)) / SHELF_COLS;

const MOOD_COLORS: Record<string, string> = {
  melancholic: '#7B5EA7',
  introspective: '#4A8FA8',
  adventurous: '#F06543',
  romantic: '#C2455E',
  thrilling: '#3A9E6E',
};

function chunkArray<T>(arr: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size),
  );
}

export default function ProfileScreen() {
  const navigation = useNavigation<NavProp>();
  const { favorites } = useFavorites();

  const moodCounts = favorites.reduce<Record<string, number>>((acc, book) => {
    if (book.mood) acc[book.mood] = (acc[book.mood] ?? 0) + 1;
    return acc;
  }, {});

  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const shelfRows = chunkArray(favorites, SHELF_COLS);

  function openBook(book: Book) {
    navigation.navigate('BookDetail', { book });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F4" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={36} color="#6B6B6B" />
            </View>
          </View>
          <Text style={styles.username}>Reader</Text>
          <Text style={styles.userSub}>Book enthusiast</Text>
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{favorites.length}</Text>
            <Text style={styles.statLabel}>Books{'\n'}Saved</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{Object.keys(moodCounts).length}</Text>
            <Text style={styles.statLabel}>Moods{'\n'}Explored</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, topMood ? styles.statNumberMood : null]} numberOfLines={1}>
              {topMood ?? '—'}
            </Text>
            <Text style={styles.statLabel}>Top{'\n'}Mood</Text>
          </View>
        </View>

        {/* Mood breakdown */}
        {Object.keys(moodCounts).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mood Breakdown</Text>
            {Object.entries(moodCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([mood, count]) => {
                const color = MOOD_COLORS[mood] ?? '#AAAAAA';
                return (
                  <View key={mood} style={styles.moodRow}>
                    <View style={[styles.moodDot, { backgroundColor: color }]} />
                    <Text style={styles.moodName}>{mood}</Text>
                    <View style={styles.moodBarBg}>
                      <View
                        style={[
                          styles.moodBarFill,
                          { width: `${(count / favorites.length) * 100}%`, backgroundColor: color },
                        ]}
                      />
                    </View>
                    <Text style={styles.moodCount}>{count}</Text>
                  </View>
                );
              })}
          </View>
        )}

        {/* My Shelf */}
        <View style={styles.shelfSection}>
          <View style={styles.shelfHeader}>
            <Ionicons name="bookmark" size={18} color="#1A1A1A" />
            <Text style={styles.shelfTitle}>My Shelf</Text>
            {favorites.length > 0 && (
              <Text style={styles.shelfCount}>{favorites.length} {favorites.length === 1 ? 'book' : 'books'}</Text>
            )}
          </View>

          {favorites.length === 0 ? (
            <View style={styles.shelfEmpty}>
              <Text style={styles.shelfEmptyText}>No books saved yet. Explore and tap the bookmark icon to save books here.</Text>
            </View>
          ) : (
            <View style={styles.shelfGrid}>
              {shelfRows.map((row, rowIdx) => (
                <View key={rowIdx} style={styles.shelfRow}>
                  {row.map((book) => (
                    <TouchableOpacity
                      key={book.id}
                      style={styles.shelfCard}
                      onPress={() => openBook(book)}
                      activeOpacity={0.85}
                    >
                      <View style={styles.shelfCoverWrap}>
                        {book.coverImage ? (
                          <Image
                            source={{ uri: book.coverImage }}
                            style={styles.shelfCover}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={[styles.shelfCoverPlaceholder, { flex: 1, backgroundColor: book.coverColor }]}>
                            <Text style={styles.shelfInitial}>{book.title.charAt(0)}</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.shelfCardTitle} numberOfLines={2}>{book.title}</Text>
                      <Text style={styles.shelfCardAuthor} numberOfLines={1}>{book.author}</Text>
                    </TouchableOpacity>
                  ))}
                  {row.length < SHELF_COLS &&
                    Array.from({ length: SHELF_COLS - row.length }).map((_, i) => (
                      <View key={`pad-${i}`} style={{ width: SHELF_CARD_W }} />
                    ))}
                </View>
              ))}
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F7F4',
  },
  content: {
    paddingHorizontal: SIDE_PAD,
    paddingBottom: 48,
  },
  avatarSection: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 24,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: '#EDE9E3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#F0EEEA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  username: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.3,
  },
  userSub: {
    fontSize: 14,
    color: '#AAAAAA',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0EEEA',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  statNumberMood: {
    fontSize: 14,
    textTransform: 'capitalize',
    color: '#F06543',
  },
  statLabel: {
    fontSize: 12,
    color: '#AAAAAA',
    textAlign: 'center',
    lineHeight: 16,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#EDE9E3',
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    gap: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F0EEEA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  moodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  moodDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  moodName: {
    width: 90,
    fontSize: 13,
    color: '#444444',
    textTransform: 'capitalize',
    fontWeight: '500',
  },
  moodBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: '#F0EEEA',
    borderRadius: 3,
    overflow: 'hidden',
  },
  moodBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  moodCount: {
    width: 20,
    fontSize: 13,
    color: '#AAAAAA',
    textAlign: 'right',
    fontWeight: '600',
  },
  shelfSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F0EEEA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  shelfHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  shelfTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A1A',
    flex: 1,
  },
  shelfCount: {
    fontSize: 13,
    color: '#AAAAAA',
  },
  shelfEmpty: {
    paddingVertical: 12,
  },
  shelfEmptyText: {
    fontSize: 14,
    color: '#AAAAAA',
    lineHeight: 21,
    textAlign: 'center',
  },
  shelfGrid: {
    gap: SHELF_GAP,
  },
  shelfRow: {
    flexDirection: 'row',
    gap: SHELF_GAP,
  },
  shelfCard: {
    width: SHELF_CARD_W,
    overflow: 'hidden',
  },
  shelfCoverWrap: {
    width: SHELF_CARD_W,
    height: SHELF_CARD_W * 1.4,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 6,
  },
  shelfCover: {
    width: '100%',
    height: '100%',
  },
  shelfCoverPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  shelfInitial: {
    fontSize: 28,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.3)',
  },
  shelfCardTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1A1A1A',
    lineHeight: 15,
    marginBottom: 2,
  },
  shelfCardAuthor: {
    fontSize: 10,
    color: '#AAAAAA',
  },
});
