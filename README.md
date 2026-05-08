# React Native TextInput Chat Demo

A comprehensive chat UI demo built with [react-native-gifted-chat](https://github.com/faridsafi/react-native-gifted-chat).

## Features

- **Custom Send Button** - Styled send button with disabled state
- **Custom Message Bubbles** - Timestamps and read receipt indicators
- **Action Button** - Photo, Location, Document attachments via ActionSheet
- **Accessory Toolbar** - Microphone, emoji, and attachment buttons
- **Typing Indicator** - Animated typing dots
- **Quick Replies** - Bot-style quick reply buttons
- **Swipe-to-Reply** - Swipe left on messages to reply
- **Reply Preview** - Shows reply context in input
- **Long-press Actions** - Copy, delete, or reply to messages
- **Auto-responder** - Simulated bot responses

## Requirements

| Package | Version |
|---------|---------|
| React Native | >= 0.70.0 |
| iOS | >= 13.4 |
| Android | API 21+ |
| TypeScript | >= 5.0 |

## Installation

### 1. Install Dependencies

```bash
npm install react-native-gifted-chat react-native-reanimated react-native-gesture-handler react-native-safe-area-context react-native-keyboard-controller
```

Or with yarn:

```bash
yarn add react-native-gifted-chat react-native-reanimated react-native-gesture-handler react-native-safe-area-context react-native-keyboard-controller
```

### 2. Configure Babel

Add the worklets plugin to `babel.config.js`:

```javascript
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['react-native-worklets/plugin'],
};
```

### 3. Install iOS Pods

```bash
cd ios && pod install
```

### 4. Install Worklets (if using Reanimated v4)

```bash
npm install react-native-worklets
```

## Usage

### Basic Usage

```tsx
import { GiftedChat } from 'react-native-gifted-chat';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

function App() {
  const [messages, setMessages] = useState([]);

  const onSend = useCallback((messages = []) => {
    setMessages(previousMessages =>
      GiftedChat.append(previousMessages, messages),
    );
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GiftedChat
        messages={messages}
        onSend={messages => onSend(messages)}
        user={{
          _id: 1,
        }}
      />
    </GestureHandlerRootView>
  );
}
```

### With Keyboard Offset

For proper keyboard handling, use safe area insets:

```tsx
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function ChatScreen() {
  const insets = useSafeAreaInsets();

  return (
    <GiftedChat
      keyboardAvoidingViewProps={{
        keyboardVerticalOffset: insets.top + 44,
      }}
      // ... other props
    />
  );
}
```

### With Navigation Header

```tsx
import { useHeaderHeight } from '@react-navigation/elements';

function ChatScreen() {
  const headerHeight = useHeaderHeight();

  return (
    <GiftedChat
      keyboardAvoidingViewProps={{ keyboardVerticalOffset: headerHeight }}
      // ... other props
    />
  );
}
```

## Demo Component

This project includes a full-featured chat demo at `src/components/TextIntput.tsx`.

### Using the Demo

```tsx
// App.tsx
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TextInput from './src/components/TextIntput';

function App() {
  return (
    <SafeAreaProvider>
      <TextInput />
    </SafeAreaProvider>
  );
}
```

## Key Props Reference

| Prop | Description |
|------|-------------|
| `messages` | Array of message objects |
| `onSend` | Callback when sending a message |
| `user` | Current user object `{ _id, name, avatar }` |
| `renderBubble` | Custom bubble component |
| `renderSend` | Custom send button |
| `renderActions` | Custom action button (left of input) |
| `renderAccessory` | Custom accessory toolbar (below input) |
| `onLongPressMessage` | Callback for long-press actions |
| `quickReplies` | Quick reply buttons configuration |
| `reply` | Reply/swipe-to-reply configuration |
| `isTyping` | Show typing indicator |
| `keyboardAvoidingViewProps` | Keyboard handling props |

## Message Structure

```typescript
interface IMessage {
  _id: string | number;
  text: string;
  createdAt: Date | number;
  user: {
    _id: string | number;
    name?: string;
    avatar?: string;
  };
  image?: string;
  video?: string;
  audio?: string;
  system?: boolean;
  sent?: boolean;
  received?: boolean;
  quickReplies?: QuickReplies;
  replyMessage?: ReplyMessage;
}
```

## Running the App

### iOS

```bash
npm run ios
```

### Android

```bash
npm run android
```

### Start Metro

```bash
npm start
```

## Troubleshooting

### "Unable to find specification for RNWorklets"

Run:
```bash
cd ios && pod install --repo-update
```

### Build errors with xcconfig

Reset CocoaPods:
```bash
cd ios && rm -rf Pods Podfile.lock && pod install
```

## Preview

| Text Input |
| :---: |
| <video src="https://github.com/user-attachments/assets/00571144-e46c-4e2d-ba15-4182a4f42510" controls></video> |


