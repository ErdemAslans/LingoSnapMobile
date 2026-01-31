// LingoSnap Mobile - Translate Screen

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { translateText } from '../services/groq';
import { TranslationResult } from '../types';

interface Props {
  apiKey: string;
  enableTTS: boolean;
  onTranslation: (original: string, result: TranslationResult) => void;
  initialText?: string | null;
  onClearInitialText?: () => void;
}

export default function TranslateScreen({
  apiKey,
  enableTTS,
  onTranslation,
  initialText,
  onClearInitialText,
}: Props) {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const hasAutoTranslated = useRef(false);

  // Handle initial text from intent (auto-translate)
  useEffect(() => {
    if (initialText && !hasAutoTranslated.current) {
      hasAutoTranslated.current = true;
      setInputText(initialText);

      // Auto-translate after setting text
      const autoTranslate = async () => {
        setIsLoading(true);
        setError('');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        try {
          const translationResult = await translateText(initialText.trim(), apiKey);
          setResult(translationResult);
          onTranslation(initialText.trim(), translationResult);

          if (enableTTS && translationResult.translation) {
            Speech.speak(translationResult.translation, { language: 'tr-TR' });
          }

          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Çeviri yapılamadı';
          setError(message);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
          setIsLoading(false);
          onClearInitialText?.();
        }
      };

      autoTranslate();
    }
  }, [initialText, apiKey, enableTTS, onTranslation, onClearInitialText]);

  // Reset auto-translate flag when initialText changes to null
  useEffect(() => {
    if (!initialText) {
      hasAutoTranslated.current = false;
    }
  }, [initialText]);

  const handleTranslate = useCallback(async () => {
    if (!inputText.trim()) {
      Alert.alert('Uyarı', 'Lütfen çevrilecek bir metin girin');
      return;
    }

    setIsLoading(true);
    setError('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const translationResult = await translateText(inputText.trim(), apiKey);
      setResult(translationResult);
      onTranslation(inputText.trim(), translationResult);

      // Auto-speak if TTS enabled
      if (enableTTS && translationResult.translation) {
        Speech.speak(translationResult.translation, { language: 'tr-TR' });
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Çeviri yapılamadı';
      setError(message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, apiKey, enableTTS, onTranslation]);

  const handlePaste = useCallback(async () => {
    const text = await Clipboard.getStringAsync();
    if (text) {
      setInputText(text);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  const handleCopy = useCallback(async () => {
    if (result?.translation) {
      await Clipboard.setStringAsync(result.translation);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Kopyalandı', 'Çeviri panoya kopyalandı');
    }
  }, [result]);

  const handleSpeak = useCallback((text: string, language: string) => {
    Speech.speak(text, { language });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const handleClear = useCallback(() => {
    setInputText('');
    setResult(null);
    setError('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>L</Text>
        </View>
        <Text style={styles.title}>LingoSnap</Text>
      </View>

      {/* Input Section */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardLabel}>İngilizce</Text>
          <View style={styles.cardActions}>
            <TouchableOpacity onPress={handlePaste} style={styles.iconButton}>
              <Text style={styles.iconText}>📋</Text>
            </TouchableOpacity>
            {inputText.length > 0 && (
              <TouchableOpacity onPress={handleClear} style={styles.iconButton}>
                <Text style={styles.iconText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Çevrilecek metni girin..."
          placeholderTextColor="#666"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
        {inputText.length > 0 && (
          <TouchableOpacity
            onPress={() => handleSpeak(inputText, 'en-US')}
            style={styles.speakButton}
          >
            <Text style={styles.speakText}>🔊 Dinle</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Translate Button */}
      <TouchableOpacity
        style={[styles.translateButton, isLoading && styles.translateButtonDisabled]}
        onPress={handleTranslate}
        disabled={isLoading || !inputText.trim()}
      >
        {isLoading ? (
          <ActivityIndicator color="#000" />
        ) : (
          <Text style={styles.translateButtonText}>Çevir</Text>
        )}
      </TouchableOpacity>

      {/* Error */}
      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {/* Result Section */}
      {result && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>Türkçe</Text>
            <View style={styles.cardActions}>
              <TouchableOpacity onPress={handleCopy} style={styles.iconButton}>
                <Text style={styles.iconText}>📋</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.resultText}>{result.translation}</Text>
          <TouchableOpacity
            onPress={() => handleSpeak(result.translation, 'tr-TR')}
            style={styles.speakButton}
          >
            <Text style={styles.speakText}>🔊 Dinle</Text>
          </TouchableOpacity>

          {/* Alternatives */}
          {result.alternatives && result.alternatives.length > 0 && (
            <View style={styles.alternativesSection}>
              <Text style={styles.alternativesLabel}>Alternatifler:</Text>
              {result.alternatives.map((alt, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={async () => {
                    await Clipboard.setStringAsync(alt);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <Text style={styles.alternativeText}>• {alt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Examples */}
          {result.examples && result.examples.length > 0 && (
            <View style={styles.examplesSection}>
              <Text style={styles.examplesLabel}>Örnekler:</Text>
              {result.examples.map((example, index) => (
                <Text key={index} style={styles.exampleText}>
                  "{example}"
                </Text>
              ))}
            </View>
          )}
        </View>
      )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  card: {
    backgroundColor: '#111',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#222',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
    textTransform: 'uppercase',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    padding: 4,
  },
  iconText: {
    fontSize: 18,
  },
  input: {
    fontSize: 16,
    color: '#fff',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  speakButton: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#222',
    borderRadius: 8,
  },
  speakText: {
    fontSize: 14,
    color: '#fff',
  },
  translateButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  translateButtonDisabled: {
    opacity: 0.5,
  },
  translateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  errorCard: {
    backgroundColor: '#331111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#662222',
  },
  errorText: {
    color: '#ff6666',
    fontSize: 14,
  },
  resultText: {
    fontSize: 18,
    color: '#fff',
    lineHeight: 26,
  },
  alternativesSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  alternativesLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
    marginBottom: 8,
  },
  alternativeText: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 4,
  },
  examplesSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  examplesLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 14,
    color: '#888',
    fontStyle: 'italic',
    marginBottom: 4,
  },
});
