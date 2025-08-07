import React, { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useChatStore } from '../store/useChatStore';
import { TMessageJSON, TReaction } from '../types';

// Extend the message type to handle different timestamp formats from various APIs
interface MessageWithCreatedAt extends TMessageJSON {
  created_at?: string | number;
}

interface MessageBubbleProps {
  message: TMessageJSON & { created_at?: string | number };
  currentUserId: string;
  hideSenderInfo?: boolean; // Hide sender info when consecutive messages are from same person
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, currentUserId, hideSenderInfo }) => {
  console.log("Message data:", message);
  const { participants } = useChatStore();
  
  // Figure out if this message is from the current user (for styling and "You" label)
  const isSelf = message.senderId === currentUserId;
  
  // Check if message was edited (updatedAt will be different from sentAt if edited)
  const isEdited = message.updatedAt !== message.sentAt;
  
  // Filter out only image attachments for display
  const imageAttachments = message.attachments?.filter(att => att.type === 'image') || [];

  // console.log('msg:', message.text, 'senderId:', message.senderId, 'currentUserId:', currentUserId, 'isSelf:', isSelf);

  // State to track which reaction the user tapped on (for showing who reacted)
  const [selectedReaction, setSelectedReaction] = useState<TReaction | null>(null);

  // Helper function to get all usernames who reacted with a specific emoji
  // This creates a nice "John, Jane, and 3 others reacted with 👍" type display
  const getReactionAuthors = (reactionValue: string) => {
    const users = message.reactions
      ?.filter((r) => r.value === reactionValue)
      .map((r) => {
        // Find the participant name by matching their UUID
        const p = participants.find((u) => u.id === r.participantUuid);
        return p?.name ?? 'Unknown';
      }) ?? [];
    return Array.from(new Set(users)); // Remove duplicates in case of data issues
  };

  // Figure out what name to display for the sender
  let senderName = 'Unknown';
  if (isSelf) {
    senderName = 'You'; // Show "You" for current user's messages
  } else {
    // Look up the participant's name from our participants list
    const sender = participants.find((p) => p.id === message.senderId);
    if (sender) senderName = sender.name;
  }

  // Handle different timestamp formats that might come from various APIs
  // Some APIs send ISO strings, others send Unix timestamps, some in seconds, some in milliseconds
  let date: Date | null = null;
  let raw = (message as any).created_at ?? message.timestamp;
  if (typeof raw === 'string') {
    // Try parsing as ISO string (most common format)
    date = new Date(raw);
  } else if (typeof raw === 'number') {
    // Heuristic: if it's 10 digits, treat as seconds; if 13, treat as milliseconds
    // This handles different timestamp formats gracefully
    if (raw > 1e12) {
      date = new Date(raw); // Already in milliseconds
    } else {
      date = new Date(raw * 1000); // Convert seconds to milliseconds
    }
  }
  // Fallback to current time if all parsing fails
  if (!date || isNaN(date.getTime())) {
    date = new Date();
  }

  // Format the time as "2:30 PM" for display
  let time = '';
  try {
    time = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch (e) {
    // Fallback formatting if Intl.DateTimeFormat fails
    time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <View style={[styles.container, isSelf ? styles.selfContainer : styles.otherContainer]}>
      {/* Show sender info (avatar + name) only for other people's messages and when not hiding it */}
      {!isSelf && !hideSenderInfo && (
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {/* Create initials from the sender's name (e.g., "John Doe" -> "JD") */}
              {senderName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)}
            </Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.senderName}>{senderName}</Text>
          </View>
        </View>
      )}
      
      {/* The actual message bubble with different styling for self vs others */}
      <View style={[styles.bubble, isSelf ? styles.selfBubble : styles.otherBubble]}>
        {/* Show the message text if it exists */}
        {message.text ? (
          <Text style={styles.messageText}>{message.text}</Text>
        ) : null}
        
        {/* Display any image attachments below the text */}
        {imageAttachments.map((img) => (
          <Image
            key={img.uuid}
            source={{ uri: img.url }}
            style={styles.imageAttachment}
            resizeMode="cover"
          />
        ))}

        {/* Show timestamp and edited indicator at the bottom right */}
        <View style={styles.timestampRow}>
          <Text style={styles.timestamp}>{time}</Text>
          {isEdited && <Text style={styles.editedLabel}>(edited)</Text>}
        </View>
      </View>

      {/* Display reactions below the message bubble */}
      {message.reactions && message.reactions.length > 0 && (
        <>
          <View style={styles.reactionsRow}>
            {message.reactions.map((reaction) => (
              <Pressable key={reaction.uuid} onPress={() => setSelectedReaction(reaction)}>
                <View style={styles.reactionBubble}>
                  <Text style={styles.reactionText}>{reaction.value}</Text>
                </View>
              </Pressable>
            ))}
          </View>

          {/* Modal that pops up when user taps on a reaction to see who reacted */}
          <Modal
            visible={!!selectedReaction}
            transparent
            animationType="fade"
            onRequestClose={() => setSelectedReaction(null)}
          >
            <Pressable style={styles.modalOverlay} onPress={() => setSelectedReaction(null)}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>
                  Reacted with: {selectedReaction?.value}
                </Text>
                {getReactionAuthors(selectedReaction?.value || '').map((name, idx) => (
                  <Text key={idx} style={styles.modalText}>
                    {name}
                  </Text>
                ))}
              </View>
            </Pressable>
          </Modal>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Main container - handles alignment (left for others, right for self)
  container: {
    marginVertical: 4,
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  selfContainer: {
    alignItems: 'flex-end', // Align our own messages to the right
  },
  otherContainer: {
    alignItems: 'flex-start', // Align other people's messages to the left
  },
  
  // Header section with avatar and name (only shown for others' messages)
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16, // Make it circular
    backgroundColor: '#888',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  avatarText: {
    color: 'white',
    fontWeight: 'bold',
  },
  headerText: {
    flexDirection: 'column',
  },
  senderName: {
    fontSize: 12,
    color: '#555',
    marginBottom: 2,
    marginLeft: 4,
  },
  
  // The actual message bubble styling
  bubble: {
    maxWidth: '80%', // Don't let messages get too wide
    padding: 10,
    borderRadius: 16,
    marginBottom: 2,
  },
  selfBubble: {
    backgroundColor: '#cce6ff', // Light blue for our messages
    borderTopRightRadius: 4, // Flat corner on the right for our messages
  },
  otherBubble: {
    backgroundColor: '#eee', // Light gray for others' messages
    borderTopLeftRadius: 4, // Flat corner on the left for others' messages
  },
  messageText: {
    fontSize: 16,
    color: '#222',
  },
  
  // Timestamp and edited indicator row
  timestamp: {
    fontSize: 10,
    color: '#888',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  timestampRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
  },
  editedLabel: {
    fontSize: 10,
    color: '#888',
    fontStyle: 'italic',
  },
  
  // Reactions styling
  reactionsRow: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 4,
    flexWrap: 'wrap', // Allow reactions to wrap to next line if needed
  },
  reactionBubble: {
    backgroundColor: '#ddd',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
  },
  reactionText: {
    fontSize: 14,
  },
  
  // Modal styling for reaction details
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)', // Semi-transparent background
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    minWidth: 200,
    elevation: 5, // Android shadow
  },
  modalTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 8,
  },
  modalText: {
    fontSize: 14,
    marginBottom: 4,
  },
  
  // Image attachment styling
  imageAttachment: {
    width: 200,
    height: 200,
    borderRadius: 10,
    marginTop: 8,
  }
});

export default MessageBubble; 