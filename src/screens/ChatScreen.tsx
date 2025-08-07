import React, { useEffect } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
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
    isLoading,
    isLoadingMessages,
    isLoadingParticipants,
    isLoadingInfo,
  } = useChatStore();

  // Initialize chat data on component mount
  useEffect(() => {
    (async () => {
      await hydrateFromStorage();           
      await fetchInfo();                    
      await fetchParticipants();            
      await fetchAllMessages();            
    })();
  
  }, []);

  // Show full-screen loading when initially loading data from storage
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading chat data...</Text>
      </View>
    );
  }

  // Show loading when fetching messages for the first time (no existing messages)
  if (isLoadingMessages && messages.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading messages...</Text>
      </View>
    );
  }

  return (
   <View style={styles.container}>
    <FlatList
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item, index }) => {
        // Check if previous message is from same sender to hide duplicate sender info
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
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No messages yet.</Text>
          {isLoadingMessages && (
            <Text style={styles.loadingText}>Loading messages...</Text>
          )}
        </View>
      }
      ListHeaderComponent={
        // Show loading banner at top when fetching session info or participants
        isLoadingInfo || isLoadingParticipants ? (
          <View style={styles.headerLoadingContainer}>
            <Text style={styles.headerLoadingText}>
              {isLoadingInfo ? 'Loading session info...' : 'Loading participants...'}
            </Text>
          </View>
        ) : null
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 8,
  },
  headerLoadingContainer: {
    padding: 12,
    backgroundColor: '#e8f4fd',
    borderRadius: 8,
    marginBottom: 8,
  },
  headerLoadingText: {
    fontSize: 14,
    color: '#0066cc',
    textAlign: 'center',
  },
});

export default ChatScreen; 