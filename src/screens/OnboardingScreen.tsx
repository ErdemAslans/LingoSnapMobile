// LingoSnap Mobile - Onboarding Screen

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Alert,
  Animated,
} from 'react-native';
import * as Haptics from 'expo-haptics';

interface Props {
  onComplete: (apiKey: string) => void;
}

export default function OnboardingScreen({ onComplete }: Props) {
  const [step, setStep] = useState(1);
  const [apiKey, setApiKey] = useState('');
  const [isValidating, setIsValidating] = useState(false);

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStep(2);
  };

  const handleComplete = async () => {
    if (!apiKey || apiKey.length < 10) {
      Alert.alert('Uyarı', 'Lütfen geçerli bir API anahtarı girin');
      return;
    }

    setIsValidating(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Simple validation delay
    setTimeout(() => {
      setIsValidating(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onComplete(apiKey);
    }, 500);
  };

  if (step === 1) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>L</Text>
            </View>
          </View>

          <Text style={styles.title}>LingoSnap'e Hoş Geldin!</Text>
          <Text style={styles.subtitle}>
            Herhangi bir İngilizce metni anında Türkçe'ye çevir
          </Text>

          {/* Features */}
          <View style={styles.features}>
            <View style={styles.feature}>
              <View style={[styles.featureIcon, { backgroundColor: 'rgba(59, 130, 246, 0.2)' }]}>
                <Text style={styles.featureEmoji}>⚡</Text>
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Anında Çeviri</Text>
                <Text style={styles.featureDescription}>
                  Saniyeler içinde doğru çeviri al
                </Text>
              </View>
            </View>

            <View style={styles.feature}>
              <View style={[styles.featureIcon, { backgroundColor: 'rgba(168, 85, 247, 0.2)' }]}>
                <Text style={styles.featureEmoji}>🔊</Text>
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Sesli Telaffuz</Text>
                <Text style={styles.featureDescription}>
                  Doğru telaffuzu dinle
                </Text>
              </View>
            </View>

            <View style={styles.feature}>
              <View style={[styles.featureIcon, { backgroundColor: 'rgba(234, 179, 8, 0.2)' }]}>
                <Text style={styles.featureEmoji}>⭐</Text>
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Favorilere Kaydet</Text>
                <Text style={styles.featureDescription}>
                  Önemli çevirileri sakla
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
            <Text style={styles.primaryButtonText}>Başlayalım</Text>
            <Text style={styles.buttonArrow}>→</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setStep(1);
          }}
        >
          <Text style={styles.backText}>← Geri</Text>
        </TouchableOpacity>

        <Text style={styles.stepTitle}>API Anahtarı</Text>
        <Text style={styles.stepDescription}>
          LingoSnap, çeviri için Groq AI kullanır. Ücretsiz bir API anahtarı
          almanız gerekiyor.
        </Text>

        {/* Steps */}
        <View style={styles.steps}>
          <View style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepText}>
                Groq Console'a gidin ve ücretsiz hesap oluşturun
              </Text>
              <TouchableOpacity
                onPress={() => Linking.openURL('https://console.groq.com/')}
              >
                <Text style={styles.stepLink}>console.groq.com →</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <Text style={styles.stepText}>
              API Keys bölümünden yeni bir anahtar oluşturun
            </Text>
          </View>

          <View style={styles.stepRow}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <Text style={styles.stepText}>Anahtarı aşağıya yapıştırın</Text>
          </View>
        </View>

        {/* API Key Input */}
        <TextInput
          style={styles.input}
          value={apiKey}
          onChangeText={setApiKey}
          placeholder="gsk_..."
          placeholderTextColor="#666"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TouchableOpacity
          style={[
            styles.primaryButton,
            (!apiKey || isValidating) && styles.primaryButtonDisabled,
          ]}
          onPress={handleComplete}
          disabled={!apiKey || isValidating}
        >
          <Text style={styles.primaryButtonText}>
            {isValidating ? 'Kontrol ediliyor...' : 'Tamamla'}
          </Text>
          {!isValidating && <Text style={styles.buttonArrow}>✓</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  logoText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#000',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 40,
  },
  features: {
    gap: 16,
    marginBottom: 40,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureEmoji: {
    fontSize: 24,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  featureDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  primaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 18,
    gap: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  buttonArrow: {
    fontSize: 18,
    color: '#000',
  },
  backButton: {
    marginBottom: 24,
  },
  backText: {
    fontSize: 14,
    color: '#888',
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    color: '#888',
    lineHeight: 20,
    marginBottom: 32,
  },
  steps: {
    gap: 20,
    marginBottom: 32,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#222',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  stepContent: {
    flex: 1,
  },
  stepText: {
    fontSize: 14,
    color: '#fff',
    flex: 1,
  },
  stepLink: {
    fontSize: 12,
    color: '#3b82f6',
    marginTop: 4,
  },
  input: {
    backgroundColor: '#111',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 18,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 16,
  },
});
