// LingoSnap Mobile - History Screen

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { HistoryEntry } from '../types';

interface Props {
  history: HistoryEntry[];
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

type Filter = 'all' | 'favorites';

export default function HistoryScreen({
  history,
  onToggleFavorite,
  onDelete,
  onClearAll,
}: Props) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const filteredHistory = history.filter((entry) => {
    // Apply filter
    if (filter === 'favorites' && !entry.isFavorite) return false;

    // Apply search
    if (search) {
      const searchLower = search.toLowerCase();
      return (
        entry.originalText.toLowerCase().includes(searchLower) ||
        entry.result.translation.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const favoriteCount = history.filter((e) => e.isFavorite).length;

  const handleCopy = async (text: string) => {
    await Clipboard.setStringAsync(text);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Sil', 'Bu çeviriyi silmek istediğinden emin misin?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          onDelete(id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  const handleClearAll = () => {
    Alert.alert('Tümünü Sil', 'Tüm çeviri geçmişini silmek istediğinden emin misin?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Tümünü Sil',
        style: 'destructive',
        onPress: () => {
          onClearAll();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: HistoryEntry }) => (
    <View style={[styles.card, item.isFavorite && styles.cardFavorite]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardMeta}>
          {item.isFavorite && <Text style={styles.starIcon}>⭐</Text>}
          <Text style={styles.timestamp}>
            {new Date(item.timestamp).toLocaleString('tr-TR')}
          </Text>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity
            onPress={() => {
              onToggleFavorite(item.id);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={styles.actionButton}
          >
            <Text style={styles.actionIcon}>{item.isFavorite ? '★' : '☆'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleCopy(item.result.translation)}
            style={styles.actionButton}
          >
            <Text style={styles.actionIcon}>📋</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleDelete(item.id)}
            style={styles.actionButton}
          >
            <Text style={styles.actionIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.originalText} numberOfLines={2}>
        {item.originalText}
      </Text>
      <Text style={styles.translationText}>{item.result.translation}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Çeviri Geçmişi</Text>
        {history.length > 0 && (
          <TouchableOpacity onPress={handleClearAll} style={styles.clearButton}>
            <Text style={styles.clearButtonText}>Temizle</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
          onPress={() => setFilter('all')}
        >
          <Text
            style={[styles.filterTabText, filter === 'all' && styles.filterTabTextActive]}
          >
            Tümü ({history.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterTab,
            filter === 'favorites' && styles.filterTabFavorite,
          ]}
          onPress={() => setFilter('favorites')}
        >
          <Text
            style={[
              styles.filterTabText,
              filter === 'favorites' && styles.filterTabTextFavorite,
            ]}
          >
            ⭐ Favoriler ({favoriteCount})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Çevirilerde ara..."
          placeholderTextColor="#666"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} style={styles.clearSearch}>
            <Text style={styles.clearSearchText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      {filteredHistory.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>
            {filter === 'favorites' ? '⭐' : '📝'}
          </Text>
          <Text style={styles.emptyText}>
            {filter === 'favorites'
              ? 'Henüz favori çevirin yok'
              : 'Henüz çeviri yapmadın'}
          </Text>
          <Text style={styles.emptySubtext}>
            {filter === 'favorites'
              ? 'Çevirileri yıldızlayarak favorilere ekle'
              : 'Çeviri ekranından ilk çevirini yap!'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredHistory}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  clearButtonText: {
    fontSize: 12,
    color: '#888',
  },
  filterTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'transparent',
  },
  filterTabActive: {
    backgroundColor: '#fff',
  },
  filterTabFavorite: {
    backgroundColor: 'rgba(234, 179, 8, 0.2)',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#888',
  },
  filterTabTextActive: {
    color: '#000',
  },
  filterTabTextFavorite: {
    color: '#eab308',
  },
  searchContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: '#111',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#222',
  },
  clearSearch: {
    position: 'absolute',
    right: 12,
    top: 12,
    padding: 4,
  },
  clearSearchText: {
    color: '#666',
    fontSize: 16,
  },
  listContent: {
    paddingBottom: 100,
  },
  card: {
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#222',
  },
  cardFavorite: {
    borderColor: 'rgba(234, 179, 8, 0.3)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starIcon: {
    fontSize: 12,
  },
  timestamp: {
    fontSize: 12,
    color: '#666',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionButton: {
    padding: 4,
  },
  actionIcon: {
    fontSize: 16,
  },
  originalText: {
    fontSize: 14,
    color: '#888',
    marginBottom: 4,
  },
  translationText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#555',
  },
});
