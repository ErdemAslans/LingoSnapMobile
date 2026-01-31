// LingoSnap Mobile - Main App

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useShareIntent } from 'expo-share-intent';

// Services
import {
  requestNotificationPermission,
  showTranslationNotification,
  setupNotificationListener,
} from './src/services/notification';
import { translateText } from './src/services/groq';

// Hooks
import { useSettings } from './src/hooks/useSettings';
import { useHistory } from './src/hooks/useHistory';

// Screens
import OnboardingScreen from './src/screens/OnboardingScreen';
import TranslateScreen from './src/screens/TranslateScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Types
import { TranslationResult } from './src/types';

type Tab = 'translate' | 'history' | 'settings';

export default function App() {
  const { settings, stats, isLoaded, updateSettings, recordTranslation } = useSettings();
  const { history, allHistory, addEntry, toggleFavorite, deleteEntry, clearAll } = useHistory();
  const [activeTab, setActiveTab] = useState<Tab>('translate');
  const [sharedText, setSharedText] = useState<string | null>(null);
  const hasHandledIntent = useRef(false);

  // Use expo-share-intent hook to receive shared text
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntent();

  // Request notification permission on mount
  useEffect(() => {
    requestNotificationPermission();

    // Setup notification tap listener (copy to clipboard)
    const unsubscribe = setupNotificationListener((translation) => {
      Alert.alert('Kopyalandı!', 'Çeviri panoya kopyalandı.');
    });

    return unsubscribe;
  }, []);

  // Background translate function (for quick translate without opening app fully)
  const backgroundTranslate = useCallback(
    async (text: string) => {
      if (!settings.apiKey) return;

      try {
        const result = await translateText(text.trim(), settings.apiKey);
        await showTranslationNotification(text, result.translation);
        await addEntry(text.trim(), result);
        await recordTranslation();
      } catch (error) {
        console.error('Background translate error:', error);
      }
    },
    [settings.apiKey, addEntry, recordTranslation]
  );

  // Handle incoming share intent (text selection from other apps)
  useEffect(() => {
    if (hasShareIntent && shareIntent && !hasHandledIntent.current) {
      hasHandledIntent.current = true;

      // Get the shared text
      const text = shareIntent.text;

      if (text && text.trim()) {
        console.log('Received shared text:', text);

        // If notification mode is enabled and API key exists, do background translate
        if (settings.enableNotificationMode && settings.apiKey) {
          backgroundTranslate(text.trim());
        } else {
          // Otherwise, show in the translate screen
          setSharedText(text.trim());
          setActiveTab('translate');
        }
      }

      // Reset the intent after handling
      resetShareIntent();

      // Reset the flag after a short delay so new intents can be handled
      setTimeout(() => {
        hasHandledIntent.current = false;
      }, 1000);
    }
  }, [hasShareIntent, shareIntent, settings.apiKey, settings.enableNotificationMode, backgroundTranslate, resetShareIntent]);

  // Clear shared text after use
  const handleClearSharedText = useCallback(() => {
    setSharedText(null);
  }, []);

  // Handle onboarding completion
  const handleOnboardingComplete = useCallback(
    async (apiKey: string) => {
      await updateSettings({
        apiKey,
        hasCompletedOnboarding: true,
      });
    },
    [updateSettings]
  );

  // Handle translation
  const handleTranslation = useCallback(
    async (original: string, result: TranslationResult) => {
      await addEntry(original, result);
      await recordTranslation();
    },
    [addEntry, recordTranslation]
  );

  // Loading state
  if (!isLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.loadingLogo}>
          <View style={styles.logo}>
            <ActivityIndicator size="large" color="#000" />
          </View>
        </View>
        <StatusBar style="light" />
      </View>
    );
  }

  // Show onboarding if not completed
  if (!settings.hasCompletedOnboarding || !settings.apiKey) {
    return (
      <>
        <OnboardingScreen onComplete={handleOnboardingComplete} />
        <StatusBar style="light" />
      </>
    );
  }

  // Main app
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Content */}
      <View style={styles.content}>
        {activeTab === 'translate' && (
          <TranslateScreen
            apiKey={settings.apiKey}
            enableTTS={settings.enableTTS}
            onTranslation={handleTranslation}
            initialText={sharedText}
            onClearInitialText={handleClearSharedText}
          />
        )}
        {activeTab === 'history' && (
          <HistoryScreen
            history={history}
            onToggleFavorite={toggleFavorite}
            onDelete={deleteEntry}
            onClearAll={clearAll}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsScreen
            settings={settings}
            stats={stats}
            onUpdateSettings={updateSettings}
          />
        )}
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'translate' && styles.tabActive]}
          onPress={() => setActiveTab('translate')}
        >
          <View style={styles.tabIcon}>
            <View
              style={[
                styles.tabDot,
                activeTab === 'translate' && styles.tabDotActive,
              ]}
            />
          </View>
          <View
            style={[
              styles.tabLabel,
              activeTab === 'translate' && styles.tabLabelActive,
            ]}
          >
            <TabText active={activeTab === 'translate'}>Çeviri</TabText>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'history' && styles.tabActive]}
          onPress={() => setActiveTab('history')}
        >
          <View style={styles.tabIcon}>
            <View
              style={[
                styles.tabDot,
                activeTab === 'history' && styles.tabDotActive,
              ]}
            />
          </View>
          <View
            style={[
              styles.tabLabel,
              activeTab === 'history' && styles.tabLabelActive,
            ]}
          >
            <TabText active={activeTab === 'history'}>Geçmiş</TabText>
          </View>
          {allHistory.length > 0 && (
            <View style={styles.badge}>
              <BadgeText>{allHistory.length > 99 ? '99+' : allHistory.length}</BadgeText>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'settings' && styles.tabActive]}
          onPress={() => setActiveTab('settings')}
        >
          <View style={styles.tabIcon}>
            <View
              style={[
                styles.tabDot,
                activeTab === 'settings' && styles.tabDotActive,
              ]}
            />
          </View>
          <View
            style={[
              styles.tabLabel,
              activeTab === 'settings' && styles.tabLabelActive,
            ]}
          >
            <TabText active={activeTab === 'settings'}>Ayarlar</TabText>
          </View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// Simple text components
function TabText({ children, active }: { children: string; active: boolean }) {
  return (
    <Text style={{ fontSize: 12, color: active ? '#fff' : '#666' }}>
      {children}
    </Text>
  );
}

function BadgeText({ children }: { children: string | number }) {
  return (
    <Text style={{ fontSize: 10, color: '#000', fontWeight: '600' }}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingLogo: {
    alignItems: 'center',
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#111',
    borderTopWidth: 1,
    borderTopColor: '#222',
    paddingBottom: 20,
    paddingTop: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  tabActive: {},
  tabIcon: {
    marginBottom: 4,
  },
  tabDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#333',
  },
  tabDotActive: {
    backgroundColor: '#fff',
  },
  tabLabel: {},
  tabLabelActive: {},
  badge: {
    position: 'absolute',
    top: 0,
    right: '25%',
    backgroundColor: '#fff',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
});
