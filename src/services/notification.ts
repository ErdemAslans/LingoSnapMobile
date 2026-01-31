// LingoSnap Mobile - Notification Service

import * as Notifications from 'expo-notifications';
import * as Clipboard from 'expo-clipboard';
import { Platform } from 'react-native';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Request permissions
export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('translation', {
      name: 'Çeviri Bildirimleri',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 100],
      lightColor: '#FFFFFF',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

// Show translation notification
export async function showTranslationNotification(
  originalText: string,
  translation: string
): Promise<void> {
  // Truncate if too long
  const truncatedOriginal =
    originalText.length > 50 ? originalText.substring(0, 50) + '...' : originalText;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🔤 ' + truncatedOriginal,
      body: translation,
      data: { translation, originalText },
      categoryIdentifier: 'translation',
      ...(Platform.OS === 'android' && {
        priority: Notifications.AndroidNotificationPriority.HIGH,
      }),
    },
    trigger: null, // Show immediately
  });
}

// Handle notification tap (copy translation)
export function setupNotificationListener(
  onNotificationTap?: (translation: string) => void
): () => void {
  const subscription = Notifications.addNotificationResponseReceivedListener(
    async (response) => {
      const translation = response.notification.request.content.data?.translation;
      if (translation && typeof translation === 'string') {
        // Copy to clipboard
        await Clipboard.setStringAsync(translation);
        onNotificationTap?.(translation);
      }
    }
  );

  return () => subscription.remove();
}
