import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useFavorites } from '../context/FavoritesContext';
import { Book, RootStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const NUM_COLUMNS = 2;
const CARD_GAP = 12;
const SIDE_PADDING = 20;
const CARD_WIDTH =
  (Dimensions.get('window').width - SIDE_PADDING * 2 - CARD_GAP * (NUM_COLUMNS - 1)) /
  NUM_COLUMNS;

export default function MyShelfScreen() {
  const navigation = useNavigation<NavProp>();
  const { favorites } = useFavorites();

  function openBook(book: Book) {
    navigation.navigate('BookDetail', { book });
  }

  if (favorites.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8F7F4" />
        <View style={styles.header}>
          <Text style={styles.screenTitle}>My Shelf</Text>
          <Text style={styles.screenSub}>Your saved books</Text>
        </View>
        <View style={styles.emptyState}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="bookmark-outline" size={32} color="#AAAAAA" />
          </View>
          <Text style={styles.emptyTitle}>No books saved yet</Text>
          <Text style={styles.emptyBody}>
            Explore books and tap the bookmark to save them here
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F4" />
      <View style={styles.header}>
        <Text style={styles.screenTitle}>My Shelf</Text>
        <Text style={styles.screenSub}>
          {favorites.length} {favorites.length === 1 ? 'book' : 'books'} saved
        </Text>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        numColumns={NUM_COLUMNS}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => openBook(item)}
            activeOpacity={0.85}
          >
            {item.coverImage ? (
              <Image
                source={{ uri: item.coverImage }}
                style={styles.coverImage}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.coverPlaceholder, { backgroundColor: item.coverColor }]}>
                <Text style={styles.coverInitial}>{item.title.charAt(0)}</Text>
              </View>
            )}
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.cardAuthor} numberOfLines={1}>{item.author}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F7F4',
  },
  header: {
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 24,
    paddingBottom: 20,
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
  grid: {
    paddingHorizontal: SIDE_PADDING,
    paddingBottom: 40,
  },
  row: {
    gap: CARD_GAP,
    marginBottom: CARD_GAP,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  coverImage: {
    width: '100%',
    height: CARD_WIDTH * 1.4,
  },
  coverPlaceholder: {
    width: '100%',
    height: CARD_WIDTH * 1.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverInitial: {
    fontSize: 48,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.3)',
  },
  cardInfo: {
    padding: 11,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 3,
    lineHeight: 17,
  },
  cardAuthor: {
    fontSize: 12,
    color: '#6B6B6B',
  },
});
