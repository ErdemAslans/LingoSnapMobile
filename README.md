# LingoSnap Mobile

A mobile translation app for Android that translates English text to Turkish using AI.

## Features

- **Instant Translation**: Enter text and get translations powered by Groq AI (llama-3.3-70b-versatile)
- **Text-to-Speech**: Listen to translations with native TTS
- **Translation History**: Keep track of all your translations
- **Favorites**: Star important translations for quick access
- **Quick Translate via Share**: Select text anywhere, share to LingoSnap, get instant translation
- **Notification Mode**: Get translations as notifications without opening the app
- **Dark Theme**: Eye-friendly dark interface
- **Offline History**: All translations saved locally

## Screenshots

Coming soon...

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI
- EAS CLI (for building APK)
- Groq API key (free at [console.groq.com](https://console.groq.com))

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/LingoSnapMobile.git
cd LingoSnapMobile
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npx expo start
```

### Building APK

1. Login to EAS:
```bash
eas login
```

2. Build APK:
```bash
eas build -p android --profile preview
```

## Tech Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **AI Model**: Groq API (llama-3.3-70b-versatile)
- **Storage**: AsyncStorage
- **Build**: EAS Build

## Project Structure

```
LingoSnapMobile/
├── App.tsx              # Main app component
├── src/
│   ├── screens/         # Screen components
│   │   ├── TranslateScreen.tsx
│   │   ├── HistoryScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── OnboardingScreen.tsx
│   ├── services/        # API and storage services
│   │   ├── groq.ts
│   │   ├── storage.ts
│   │   └── notification.ts
│   ├── hooks/           # Custom React hooks
│   │   ├── useSettings.ts
│   │   └── useHistory.ts
│   └── types/           # TypeScript types
│       └── index.ts
├── assets/              # App icons and images
└── plugins/             # Expo config plugins
```

## Configuration

The app requires a Groq API key to function. Users enter their API key during onboarding, and it's stored securely in AsyncStorage (never transmitted except to Groq API).

## License

MIT License

## Related

- [LingoSnap Desktop](https://github.com/nicholasxdavis/LingoSnap) - Windows/Mac/Linux version built with Tauri
