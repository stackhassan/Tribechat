# Tribe Chat 📱

A modern React Native chat application built with Expo that provides a seamless messaging experience with real-time message display, reactions, and media sharing capabilities.

## Features ✨

### Core Messaging
- **Message List**: Display all messages in a clean, organized list format
- **Participant Information**: Each message shows the sender's avatar (initials) and name
- **Timestamp Display**: Shows when each message was sent in a user-friendly format
- **Message Editing**: Clearly indicates when messages have been edited with an "(edited)" label

### Message Interactions
- **Reactions System**: Users can see and interact with message reactions
- **Reaction Details**: Tap on reactions to see who reacted with each emoji
- **Image Attachments**: Support for displaying images within messages

### User Experience
- **Message Grouping**: Consecutive messages from the same participant are grouped together
- **Smart UI**: Hides redundant sender information for grouped messages
- **Loading States**: Provides clear feedback during data loading
- **Error Handling**: Graceful handling of network issues and API failures

### Technical Features
- **Offline Support**: Caches messages and participants for offline viewing
- **Session Management**: Handles chat sessions with unique UUIDs
- **Robust API Integration**: Built-in error handling and retry logic
- **Responsive Design**: Works seamlessly across different screen sizes

## Project Overview 🚀

This Tribe Chat app was built to demonstrate modern React Native development practices with a focus on user experience and robustness. The app connects to a dummy chat server API and provides a complete messaging interface with features like message reactions, image attachments, and participant management.

**Key Technical Achievements:**
- Implemented comprehensive error handling for all API calls
- Added loading states with user-friendly feedback
- Created a robust message rendering system with grouping logic
- Built a scalable state management solution using Zustand
- Added offline persistence with AsyncStorage

## Installation & Setup 🛠️

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager
- Expo CLI (will be installed automatically)

### Step 1: Clone and Install Dependencies
```bash
# Navigate to the project directory
cd tribe-chat

# Install all dependencies
npm install
```

### Step 2: Start the Development Server
```bash
# Start the Expo development server
npx expo start
```

This will open the Expo Developer Tools in your browser and show a QR code.

## Running the App 📱

### Option 1: Using Expo Go (Recommended for Testing)

1. **Install Expo Go** on your mobile device:
   - **iOS**: Download from the [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - **Android**: Download from [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. **Scan the QR Code**:
   - **iOS**: Open your camera app and point it at the QR code
   - **Android**: Open Expo Go app and use the "Scan QR Code" feature

3. **The app will load** on your device and automatically connect to the development server

### Option 2: Using Simulators/Emulators

#### iOS Simulator (macOS only)
```bash
# Press 'i' in the terminal or click 'Run on iOS simulator' in Expo DevTools
```

#### Android Emulator
```bash
# Press 'a' in the terminal or click 'Run on Android device/emulator' in Expo DevTools
```

### Option 3: Web Browser
```bash
# Press 'w' in the terminal or click 'Run in web browser' in Expo DevTools
```

## Development Workflow 🔄

### Making Changes
1. Edit files in the `src/` directory
2. Changes will automatically reload on your device/simulator
3. Use the Expo DevTools for debugging and performance monitoring

### Project Structure
```
tribe-chat/
├── src/
│   ├── components/     # Reusable UI components
│   ├── screens/        # Screen components
│   ├── services/       # API and external services
│   ├── store/          # State management (Zustand)
│   └── types/          # TypeScript type definitions
├── app/                # Expo Router pages
└── assets/             # Images, fonts, and static files
```

## API Integration 🌐

The app connects to a dummy chat server at `https://dummy-chat-server.tribechat.com/api` and fetches:
- **Messages**: All chat messages with reactions and attachments
- **Participants**: User information and avatars
- **Session Info**: Chat session management

## Troubleshooting 🔧

### Common Issues

**"Unable to resolve module" errors**
```bash
# Clear Metro cache and restart
npx expo start --clear
```

**Expo Go not connecting**
- Ensure your phone and computer are on the same WiFi network
- Try switching between WiFi and mobile data
- Restart Expo Go app

**App not loading**
- Check that the development server is running
- Verify your internet connection
- Try refreshing the app in Expo Go

### Getting Help
- Check the [Expo documentation](https://docs.expo.dev/)
- Visit the [Expo Discord community](https://chat.expo.dev)
- Review the [React Native documentation](https://reactnative.dev/)

## Technologies Used 🛠️

- **React Native** - Cross-platform mobile development
- **Expo** - Development platform and tools
- **TypeScript** - Type-safe JavaScript
- **Zustand** - State management
- **AsyncStorage** - Local data persistence
- **Axios** - HTTP client for API calls