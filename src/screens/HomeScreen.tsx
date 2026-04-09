import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import SearchBar from '../components/SearchBar';
import BookCard from '../components/BookCard';
import { searchBooks, fetchPopular, fetchTrending, fetchTrendingNonfiction } from '../services/googleBooks';
import { Book, RootStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList> & { navigate: (screen: string) => void };

interface Section {
  title: string;
  books: Book[];
  loading: boolean;
  error: boolean;
}

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const [searchVisible, setSearchVisible] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Book[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const [popular, setPopular] = useState<Book[]>([]);
  const [popularLoading, setPopularLoading] = useState(true);
  const [popularError, setPopularError] = useState(false);

  const [fiction, setFiction] = useState<Book[]>([]);
  const [fictionLoading, setFictionLoading] = useState(true);
  const [fictionError, setFictionError] = useState(false);

  const [nonfiction, setNonfiction] = useState<Book[]>([]);
  const [nonfictionLoading, setNonfictionLoading] = useState(true);
  const [nonfictionError, setNonfictionError] = useState(false);

  useEffect(() => {
    fetchPopular(12)
      .then(setPopular)
      .catch(() => setPopularError(true))
      .finally(() => setPopularLoading(false));

    fetchTrending(12)
      .then(setFiction)
      .catch(() => setFictionError(true))
      .finally(() => setFictionLoading(false));

    fetchTrendingNonfiction(12)
      .then(setNonfiction)
      .catch(() => setNonfictionError(true))
      .finally(() => setNonfictionLoading(false));
  }, []);

  async function handleSearch() {
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchLoading(true);
    setSearchError(null);
    setSearched(true);
    try {
      const books = await searchBooks(trimmed);
      setResults(books);
    } catch {
      setSearchError('Failed to fetch results. Check your connection.');
      setResults([]);
    } finally {
      setSearchLoading(false);
    }
  }

  function handleClear(text: string) {
    setQuery(text);
    if (!text) {
      setResults([]);
      setSearched(false);
      setSearchError(null);
    }
  }

  function toggleSearch() {
    if (searchVisible) {
      setSearchVisible(false);
      setQuery('');
      setResults([]);
      setSearched(false);
      setSearchError(null);
    } else {
      setSearchVisible(true);
    }
  }

  function openBook(book: Book) {
    navigation.navigate('BookDetail', { book });
  }

  const sections: Section[] = [
    { title: 'Popular Books', books: popular, loading: popularLoading, error: popularError },
    { title: 'Trending Fiction', books: fiction, loading: fictionLoading, error: fictionError },
    { title: 'Trending Nonfiction', books: nonfiction, loading: nonfictionLoading, error: nonfictionError },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F4" />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.avatarCircle} onPress={() => (navigation as any).navigate('Profile')}>
            <Ionicons name="person" size={20} color="#6B6B6B" />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={[styles.iconBtn, searchVisible && styles.iconBtnActive]}
              onPress={toggleSearch}
            >
              <Ionicons
                name={searchVisible ? 'close' : 'search'}
                size={20}
                color={searchVisible ? '#F06543' : '#1A1A1A'}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="menu" size={20} color="#1A1A1A" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search bar */}
        {searchVisible && (
          <View style={styles.searchWrapper}>
            <SearchBar
              value={query}
              onChangeText={handleClear}
              onSubmit={handleSearch}
              autoFocus
            />
          </View>
        )}

        {/* Search loading */}
        {searchLoading && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#F06543" />
            <Text style={styles.loadingText}>Searching…</Text>
          </View>
        )}

        {/* Search error */}
        {!searchLoading && searchError && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{searchError}</Text>
          </View>
        )}

        {/* Search results */}
        {!searchLoading && searched && !searchError && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Results</Text>
              <Text style={styles.sectionSub}>
                {results.length > 0 ? `${results.length} books` : 'No results'}
              </Text>
            </View>
            {results.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardRow}>
                {results.map((book) => (
                  <BookCard key={book.id} book={book} onPress={() => openBook(book)} />
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.emptyText}>No books found for "{query}".</Text>
            )}
          </View>
        )}

        {/* Three book sections */}
        {!searched && sections.map((sec) => (
          <View key={sec.title} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{sec.title}</Text>
            </View>

            {sec.loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#F06543" />
                <Text style={styles.loadingText}>Loading…</Text>
              </View>
            ) : sec.error ? (
              <Text style={styles.emptyText}>Couldn't load books.</Text>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.cardRow}
              >
                {sec.books.map((book) => (
                  <BookCard key={book.id} book={book} onPress={() => openBook(book)} />
                ))}
              </ScrollView>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F7F4',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 48,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 8,
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EDE9E3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  iconBtnActive: {
    backgroundColor: '#FFF1EC',
  },
  searchWrapper: {
    marginBottom: 8,
  },
  section: {
    marginTop: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontSize: 13,
    color: '#AAAAAA',
  },
  cardRow: {
    paddingBottom: 4,
  },
  centered: {
    marginTop: 48,
    alignItems: 'center',
    gap: 12,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: '#AAAAAA',
  },
  errorBox: {
    marginTop: 16,
    backgroundColor: '#FFF1EC',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FBDDD2',
  },
  errorText: {
    fontSize: 14,
    color: '#C04A24',
    lineHeight: 20,
  },
  emptyText: {
    fontSize: 14,
    color: '#AAAAAA',
    lineHeight: 20,
  },
});
