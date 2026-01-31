// LingoSnap Mobile - Settings Screen

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Linking,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Settings, Stats } from '../types';

interface Props {
  settings: Settings;
  stats: Stats;
  onUpdateSettings: (updates: Partial<Settings>) => void;
}

export default function SettingsScreen({
  settings,
  stats,
  onUpdateSettings,
}: Props) {
  const [apiKeyInput, setApiKeyInput] = useState(settings.apiKey);

  const handleSaveApiKey = () => {
    if (apiKeyInput.length < 10) {
      Alert.alert('Uyarı', 'Lütfen geçerli bir API anahtarı girin');
      return;
    }
    onUpdateSettings({ apiKey: apiKeyInput });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Başarılı', 'API anahtarı kaydedildi');
  };

  const handleToggle = (key: keyof Settings, value: boolean) => {
    onUpdateSettings({ [key]: !value });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Ayarlar</Text>

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>⚡</Text>
          <Text style={styles.statValue}>{stats.totalTranslations}</Text>
          <Text style={styles.statLabel}>Toplam Çeviri</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>🔥</Text>
          <Text style={styles.statValue}>{stats.currentStreak} gün</Text>
          <Text style={styles.statLabel}>Mevcut Seri</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📊</Text>
          <Text style={styles.statValue}>{stats.todayTranslations}</Text>
          <Text style={styles.statLabel}>Bugün</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>🏆</Text>
          <Text style={styles.statValue}>{stats.longestStreak} gün</Text>
          <Text style={styles.statLabel}>En Uzun Seri</Text>
        </View>
      </View>

      {/* API Key Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>API Anahtarı</Text>
        <TextInput
          style={styles.input}
          value={apiKeyInput}
          onChangeText={setApiKeyInput}
          placeholder="gsk_..."
          placeholderTextColor="#666"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveApiKey}>
          <Text style={styles.saveButtonText}>Kaydet</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => Linking.openURL('https://console.groq.com/')}
        >
          <Text style={styles.linkText}>Ücretsiz API anahtarı al →</Text>
        </TouchableOpacity>
      </View>

      {/* Sound Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ses Ayarları</Text>

        <TouchableOpacity
          style={styles.toggleRow}
          onPress={() => handleToggle('enableTTS', settings.enableTTS)}
        >
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleIcon}>
              {settings.enableTTS ? '🔊' : '🔇'}
            </Text>
            <View>
              <Text style={styles.toggleLabel}>Sesli Telaffuz (TTS)</Text>
              <Text style={styles.toggleDescription}>
                Çevirileri otomatik seslendir
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.toggle,
              settings.enableTTS && styles.toggleActive,
            ]}
          >
            <View
              style={[
                styles.toggleKnob,
                settings.enableTTS && styles.toggleKnobActive,
              ]}
            />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.toggleRow}
          onPress={() => handleToggle('enableSound', settings.enableSound)}
        >
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleIcon}>
              {settings.enableSound ? '🔔' : '🔕'}
            </Text>
            <View>
              <Text style={styles.toggleLabel}>Bildirim Sesleri</Text>
              <Text style={styles.toggleDescription}>
                İşlem seslerini aç/kapat
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.toggle,
              settings.enableSound && styles.toggleActive,
            ]}
          >
            <View
              style={[
                styles.toggleKnob,
                settings.enableSound && styles.toggleKnobActive,
              ]}
            />
          </View>
        </TouchableOpacity>
      </View>

      {/* Quick Translate Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hızlı Çeviri</Text>

        <TouchableOpacity
          style={styles.toggleRow}
          onPress={() => handleToggle('enableNotificationMode', settings.enableNotificationMode)}
        >
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleIcon}>
              {settings.enableNotificationMode ? '⚡' : '📱'}
            </Text>
            <View style={styles.toggleTextContainer}>
              <Text style={styles.toggleLabel}>Bildirim Modu</Text>
              <Text style={styles.toggleDescription}>
                Metin seçince çeviriyi bildirim olarak göster
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.toggle,
              settings.enableNotificationMode && styles.toggleActive,
            ]}
          >
            <View
              style={[
                styles.toggleKnob,
                settings.enableNotificationMode && styles.toggleKnobActive,
              ]}
            />
          </View>
        </TouchableOpacity>

        <Text style={styles.helpText}>
          Bu mod açıkken: Metin seç → LingoSnap'e dokun → Çeviri bildirim olarak gelir
        </Text>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hakkında</Text>
        <View style={styles.aboutCard}>
          <View style={styles.aboutLogo}>
            <Text style={styles.aboutLogoText}>L</Text>
          </View>
          <View>
            <Text style={styles.aboutTitle}>LingoSnap Mobile</Text>
            <Text style={styles.aboutVersion}>Versiyon 1.2.0</Text>
          </View>
        </View>
        <Text style={styles.aboutDescription}>
          LingoSnap, İngilizce metinleri hızlıca Türkçe'ye çevirmeni sağlayan akıllı bir çeviri uygulamasıdır.
        </Text>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => Linking.openURL('https://github.com')}
        >
          <Text style={styles.linkText}>GitHub'da görüntüle →</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Groq API ile güçlendirildi</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#222',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#111',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#222',
  },
  saveButton: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  linkButton: {
    marginTop: 12,
  },
  linkText: {
    fontSize: 14,
    color: '#3b82f6',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#222',
  },
  toggleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  toggleIcon: {
    fontSize: 20,
  },
  toggleLabel: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  toggleDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  toggleTextContainer: {
    flex: 1,
  },
  helpText: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    fontStyle: 'italic',
    paddingHorizontal: 4,
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#333',
    padding: 2,
  },
  toggleActive: {
    backgroundColor: '#3b82f6',
  },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
  },
  toggleKnobActive: {
    transform: [{ translateX: 18 }],
  },
  aboutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#222',
  },
  aboutLogo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aboutLogoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  aboutTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  aboutVersion: {
    fontSize: 12,
    color: '#666',
  },
  aboutDescription: {
    fontSize: 14,
    color: '#888',
    lineHeight: 20,
    marginTop: 12,
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#444',
  },
});
