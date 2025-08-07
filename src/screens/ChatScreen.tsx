import React, { useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import MessageBubble from '../components/MessageBubble';
import { useChatStore } from '../store/useChatStore';

const ChatScreen: React.FC = () => {
  const {
    messages,
    hydrateFromStorage,
    fetchInfo,
    fetchParticipants,
    fetchAllMessages,
    currentUserId,
  } = useChatStore();

  useEffect(() => {
    (async () => {
      await hydrateFromStorage();           
      await fetchInfo();                    
      await fetchParticipants();            
      await fetchAllMessages();            
    })();
  
  }, []);

  return (
   <View style={styles.container}>
    <FlatList
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => {
        const prev = messages[index - 1];
        const isSameSenderAsPrev = prev && prev.senderId === item.senderId;
      return (
        <MessageBubble
          message={item}
          currentUserId={currentUserId}
          hideSenderInfo={isSameSenderAsPrev}
        />
    );
  }}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={
        <MessageBubble
          message={{
            id: 'empty',
            text: 'No messages.',
            senderId: '',
            timestamp: Date.now(),
            sentAt: Date.now(),
            updatedAt: Date.now(),
          }}
          currentUserId={currentUserId}
        />
      }
    />
  </View>

  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 12,
  },
  listContent: {
    paddingBottom: 16,
  },
});

export default ChatScreen; 