import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  Text,
  TouchableOpacity,
  Image,
  ActionSheetIOS,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { GiftedChat, IMessage, BubbleProps, SendProps, QuickReply } from 'react-native-gifted-chat';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const CURRENT_USER = {
  _id: 1,
  name: 'Developer',
  avatar: 'https://i.pravatar.cc/140?img=1',
};

const BOT_USER = {
  _id: 2,
  name: 'Bot Assistant',
  avatar: 'https://i.pravatar.cc/140?img=2',
};

const INITIAL_MESSAGES: IMessage[] = [
  {
    _id: 1,
    text: 'Hello! 👋 Welcome to the chat demo!\n\nTry these features:',
    createdAt: new Date(Date.now() - 60000),
    user: BOT_USER,
  },
  {
    _id: 2,
    text: '• Send a message using the send button\n• Tap + for actions (photo, location)\n• Try quick replies below\n• Long press a message to copy',
    createdAt: new Date(Date.now() - 50000),
    user: BOT_USER,
  },
  {
    _id: 3,
    text: 'This is a test message from the user',
    createdAt: new Date(Date.now() - 40000),
    user: CURRENT_USER,
    sent: true,
    received: true,
  },
];

const TypingIndicator = () => (
  <View style={styles.typingContainer}>
    <View style={styles.typingBubble}>
      <View style={styles.typingDot} />
      <View style={[styles.typingDot, styles.typingDotMiddle]} />
      <View style={styles.typingDot} />
    </View>
  </View>
);

const CustomSend = ({ onSend, text, children, ...props }: SendProps) => (
  <TouchableOpacity
    style={[styles.sendButton, !text && styles.sendButtonDisabled]}
    onPress={() => onSend([{ text: text?.trim() || '' }], true)}
    disabled={!text?.trim()}
  >
    <Text style={[styles.sendButtonText, !text && styles.sendButtonTextDisabled]}>
      ➤
    </Text>
  </TouchableOpacity>
);

const CustomBubble = (props: BubbleProps<IMessage>) => {
  const isUser = props.currentMessage?.user?._id === CURRENT_USER._id;
  
  return (
    <View style={[
      styles.bubbleContainer,
      isUser ? styles.bubbleContainerRight : styles.bubbleContainerLeft
    ]}>
      <View style={[
        styles.bubble,
        isUser ? styles.bubbleRight : styles.bubbleLeft
      ]}>
        <Text style={[
          styles.bubbleText,
          isUser ? styles.bubbleTextRight : styles.bubbleTextLeft
        ]}>
          {props.currentMessage?.text}
        </Text>
        <View style={styles.bubbleFooter}>
          <Text style={[
            styles.bubbleTime,
            isUser ? styles.bubbleTimeRight : styles.bubbleTimeLeft
          ]}>
            {props.currentMessage?.createdAt?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
          {isUser && (
            <Text style={styles.messageStatus}>
              {props.currentMessage?.received ? '✓✓' : props.currentMessage?.sent ? '✓' : '○'}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

const ChatScreen = () => {
  const [messages, setMessages] = useState<IMessage[]>(INITIAL_MESSAGES);
  const [isTyping, setIsTyping] = useState(false);
  const [replyMessage, setReplyMessage] = useState<IMessage | null>(null);
  const insets = useSafeAreaInsets();
  const textInputRef = useRef<any>(null);

  useEffect(() => {
    setMessages([
      {
        _id: '1',
        text: 'Hello! 👋 Welcome to the chat demo!\n\nTry these features:',
        createdAt: new Date(Date.now() - 60000),
        user: BOT_USER,
      },
      {
        _id: '2',
        text: '• Send a message using the send button\n• Tap + for actions (photo, location)\n• Try quick replies below\n• Long press a message to copy',
        createdAt: new Date(Date.now() - 50000),
        user: BOT_USER,
      },
    ]);
  }, []);

  const onSend = useCallback((newMessages: IMessage[] = []) => {
    const messageWithReply = replyMessage
      ? newMessages.map(msg => ({
          ...msg,
          replyMessage: {
            _id: replyMessage._id,
            text: replyMessage.text,
            user: replyMessage.user,
          },
        }))
      : newMessages;

    setMessages(previousMessages =>
      GiftedChat.append(previousMessages, messageWithReply),
    );
    setReplyMessage(null);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        _id: Date.now().toString(),
        text: 'Thanks for your message! This is an automated response.',
        createdAt: new Date(),
        user: BOT_USER,
        quickReplies: {
          type: 'radio',
          keepIt: true,
          values: [
            { title: '👍 Yes', value: 'yes' },
            { title: '👎 No', value: 'no' },
            { title: '🤷 Maybe', value: 'maybe' },
          ],
        },
      }]);
    }, 1500);
  }, [replyMessage]);

  const onQuickReply = useCallback((quickReplies: QuickReply[]) => {
    const reply = quickReplies[0]?.value || quickReplies[0]?.title;
    setMessages(prev => [...prev, {
      _id: Date.now().toString(),
      text: `Selected: ${reply}`,
      createdAt: new Date(),
      user: CURRENT_USER,
      sent: true,
    }]);
  }, []);

  const onLongPressMessage = useCallback((context: any, message: IMessage) => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Reply', 'Copy', 'Delete'],
          destructiveButtonIndex: 3,
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            setReplyMessage(message);
          } else if (buttonIndex === 2) {
            Alert.alert('Copied!', 'Message copied to clipboard');
          } else if (buttonIndex === 3) {
            setMessages(prev => prev.filter(m => m._id !== message._id));
          }
        },
      );
    }
  }, []);

  const onPressActionButton = useCallback(() => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', '📷 Photo', '📍 Location', '📄 Document'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) {
            setMessages(prev => [...prev, {
              _id: Date.now().toString(),
              text: '📷 Photo attachment selected',
              createdAt: new Date(),
              user: CURRENT_USER,
              image: 'https://picsum.photos/300/200',
            }]);
          } else if (buttonIndex === 2) {
            setMessages(prev => [...prev, {
              _id: Date.now().toString(),
              text: '📍 Location: San Francisco, CA',
              createdAt: new Date(),
              user: CURRENT_USER,
            }]);
          } else if (buttonIndex === 3) {
            setMessages(prev => [...prev, {
              _id: Date.now().toString(),
              text: '📄 Document attachment selected',
              createdAt: new Date(),
              user: CURRENT_USER,
            }]);
          }
        },
      );
    } else {
      Alert.alert('Actions', 'Photo, Location, Document options');
    }
  }, []);

  const renderActions = () => (
    <TouchableOpacity style={styles.actionButton} onPress={onPressActionButton}>
      <Text style={styles.actionButtonText}>+</Text>
    </TouchableOpacity>
  );

  const renderAccessory = () => (
    <View style={styles.accessoryContainer}>
      <TouchableOpacity style={styles.accessoryButton}>
        <Text style={styles.accessoryIcon}>🎤</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.accessoryButton}>
        <Text style={styles.accessoryIcon}>😊</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.accessoryButton}>
        <Text style={styles.accessoryIcon}>📎</Text>
      </TouchableOpacity>
    </View>
  );

  const renderReplyPreview = () => {
    if (!replyMessage) return null;
    return (
      <View style={styles.replyPreview}>
        <Text style={styles.replyPreviewText} numberOfLines={1}>
          Replying to: {replyMessage.text}
        </Text>
        <TouchableOpacity onPress={() => setReplyMessage(null)}>
          <Text style={styles.replyPreviewClose}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <GiftedChat
      messages={messages}
      onSend={onSend}
      onQuickReply={onQuickReply}
      onLongPressMessage={onLongPressMessage}
      user={CURRENT_USER}
      renderSend={CustomSend}
      renderBubble={CustomBubble}
      renderActions={renderActions}
      renderAccessory={renderAccessory}
      renderTypingIndicator={TypingIndicator}
      isTyping={isTyping}
      renderReplyPreview={renderReplyPreview}
      reply={{
        swipe: { isEnabled: true, direction: 'left' },
        message: replyMessage ? {
          _id: replyMessage._id,
          text: replyMessage.text,
          user: replyMessage.user,
        } : undefined,
        onClear: () => setReplyMessage(null),
      }}
      quickReplies={{
        onQuickReply,
      }}
      keyboardAvoidingViewProps={{
        keyboardVerticalOffset: insets.top + 44,
      }}
      renderAvatar={null}
      isUserAvatarVisible={true}
      isAvatarVisibleForEveryMessage={false}
      isUsernameVisible={false}
      showAvatarForEveryMessage={false}
      timeFormat="HH:mm"
      dateFormat="DD MMM"
      listProps={{
        contentContainerStyle: styles.listContent,
      }}
      messagesContainerStyle={styles.messagesContainer}
      textInputProps={{
        placeholder: 'Type a message...',
        style: styles.textInput,
        multiline: true,
      }}
    />
  );
};

const ChatWithKeyboardView = () => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Image
          source={{ uri: 'https://i.pravatar.cc/140?img=2' }}
          style={styles.headerAvatar}
        />
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Bot Assistant</Text>
          <Text style={styles.headerSubtitle}>Online</Text>
        </View>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={0}
      >
        <ChatScreen />
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#4CAF50',
  },
  keyboardView: {
    flex: 1,
  },
  messagesContainer: {
    backgroundColor: '#f5f5f5',
  },
  listContent: {
    paddingVertical: 8,
  },
  textInput: {
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonText: {
    fontSize: 20,
    color: '#fff',
  },
  sendButtonTextDisabled: {
    color: '#888',
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  actionButtonText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '300',
  },
  accessoryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
  },
  accessoryButton: {
    padding: 8,
    marginHorizontal: 4,
  },
  accessoryIcon: {
    fontSize: 24,
  },
  bubbleContainer: {
    marginVertical: 4,
    paddingHorizontal: 8,
  },
  bubbleContainerRight: {
    alignItems: 'flex-end',
  },
  bubbleContainerLeft: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
  },
  bubbleRight: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 4,
  },
  bubbleLeft: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  bubbleText: {
    fontSize: 16,
    lineHeight: 22,
  },
  bubbleTextRight: {
    color: '#fff',
  },
  bubbleTextLeft: {
    color: '#000',
  },
  bubbleFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 4,
  },
  bubbleTime: {
    fontSize: 10,
    opacity: 0.7,
  },
  bubbleTimeRight: {
    color: '#fff',
  },
  bubbleTimeLeft: {
    color: '#666',
  },
  messageStatus: {
    fontSize: 12,
    marginLeft: 4,
    color: '#fff',
    opacity: 0.8,
  },
  typingContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  typingBubble: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: 'center',
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#999',
    marginHorizontal: 2,
  },
  typingDotMiddle: {
    marginHorizontal: 4,
  },
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
    marginBottom: 4,
  },
  replyPreviewText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  replyPreviewClose: {
    fontSize: 16,
    color: '#999',
    paddingLeft: 8,
  },
});

export default function TextInput() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ChatWithKeyboardView />
    </GestureHandlerRootView>
  );
}