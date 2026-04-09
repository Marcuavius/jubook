import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Image,
  TouchableOpacity,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types';
import { useFavorites } from '../context/FavoritesContext';

type Props = NativeStackScreenProps<RootStackParamList, 'BookDetail'>;

type Tab = 'Movies' | 'Videos' | 'Articles';
const TABS: Tab[] = ['Movies', 'Videos', 'Articles'];

export default function BookDetailScreen({ route, navigation }: Props) {
  const { book } = route.params;
  const [activeTab, setActiveTab] = useState<Tab>('Movies');
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(book.id);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F4" />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color="#1A1A1A" />
        </TouchableOpacity>

        <Text style={styles.topBarTitle} numberOfLines={1}>{book.title}</Text>

        <View style={styles.topBarActions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => toggleFavorite(book)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={favorited ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={favorited ? '#F06543' : '#6B6B6B'}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn}>
            <Ionicons name="ellipsis-horizontal" size={20} color="#1A1A1A" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero cover */}
        <View style={styles.hero}>
          {book.coverImage ? (
            <Image source={{ uri: book.coverImage }} style={styles.cover} resizeMode="cover" />
          ) : (
            <View style={[styles.cover, styles.coverPlaceholder, { backgroundColor: book.coverColor }]}>
              <Text style={styles.coverInitial}>{book.title.charAt(0)}</Text>
            </View>
          )}
        </View>

        {/* Book info */}
        <View style={styles.info}>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.author}>{book.author}</Text>

          {/* Category tags */}
          {book.categories && book.categories.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tagRow}
            >
              {book.categories.map((cat, i) => (
                <View key={i} style={styles.tag}>
                  <Text style={styles.tagText}>{cat}</Text>
                </View>
              ))}
            </ScrollView>
          )}

          {/* Description */}
          {book.description ? (
            <Text style={styles.description}>
              {book.description.length > 300
                ? book.description.slice(0, 300) + '…'
                : book.description}
            </Text>
          ) : (
            <Text style={styles.descriptionEmpty}>No description available.</Text>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabBar}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabLabel, activeTab === tab && styles.tabLabelActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab content */}
        <View style={styles.tabContent}>
          <PlaceholderContent tab={activeTab} title={book.title} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PlaceholderContent({ tab, title }: { tab: Tab; title: string }) {
  const items =
    tab === 'Movies'
      ? [
          { label: 'Film adaptation', sub: `A movie based on "${title}"` },
          { label: "Director's cut", sub: 'Extended version with bonus scenes' },
          { label: 'Related film', sub: 'Same genre and mood' },
        ]
      : tab === 'Videos'
      ? [
          { label: 'Author interview', sub: `The author discusses "${title}"` },
          { label: 'Book summary', sub: '10-minute animated overview' },
          { label: 'Reading vlog', sub: 'Readers share their reactions' },
        ]
      : [
          { label: 'Review', sub: `Critics weigh in on "${title}"` },
          { label: 'Deep dive essay', sub: 'Themes and symbolism explored' },
          { label: 'Reader discussion', sub: 'Community analysis and theories' },
        ];

  const icon: Record<Tab, keyof typeof Ionicons.glyphMap> = {
    Movies: 'film-outline',
    Videos: 'play-circle-outline',
    Articles: 'newspaper-outline',
  };

  return (
    <>
      {items.map((item, i) => (
        <View key={i} style={styles.placeholderCard}>
          <View style={styles.placeholderIcon}>
            <Ionicons name={icon[tab]} size={20} color="#AAAAAA" />
          </View>
          <View style={styles.placeholderText}>
            <Text style={styles.placeholderLabel}>{item.label}</Text>
            <Text style={styles.placeholderSub}>{item.sub}</Text>
          </View>
          <Ionicons name="lock-closed-outline" size={14} color="#CCCCCC" />
        </View>
      ))}
      <Text style={styles.comingSoon}>Content integrations coming soon</Text>
    </>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F7F4',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  topBarTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    textAlign: 'center',
    marginHorizontal: 12,
  },
  topBarActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 28,
  },
  cover: {
    width: 170,
    height: 250,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 10,
  },
  coverPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverInitial: {
    fontSize: 72,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.3)',
  },
  info: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.3,
    marginBottom: 6,
    textAlign: 'center',
  },
  author: {
    fontSize: 15,
    color: '#6B6B6B',
    marginBottom: 16,
    textAlign: 'center',
  },
  tagRow: {
    gap: 8,
    marginBottom: 20,
    justifyContent: 'center',
  },
  tag: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#EDE9E3',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  tagText: {
    fontSize: 12,
    color: '#6B6B6B',
    fontWeight: '500',
  },
  description: {
    fontSize: 15,
    color: '#444444',
    lineHeight: 24,
    marginBottom: 28,
  },
  descriptionEmpty: {
    fontSize: 15,
    color: '#AAAAAA',
    marginBottom: 28,
    textAlign: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EDE9E3',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: '#1A1A1A',
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#AAAAAA',
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },
  tabContent: {
    paddingHorizontal: 20,
    paddingBottom: 48,
  },
  placeholderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 14,
    borderWidth: 1,
    borderColor: '#EDE9E3',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  placeholderIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F8F7F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    flex: 1,
  },
  placeholderLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 3,
  },
  placeholderSub: {
    fontSize: 12,
    color: '#AAAAAA',
  },
  comingSoon: {
    textAlign: 'center',
    fontSize: 12,
    color: '#CCCCCC',
    marginTop: 12,
  },
});
