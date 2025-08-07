import React, { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useChatStore } from '../store/useChatStore';
import { TMessageJSON, TReaction } from '../types';

interface MessageWithCreatedAt extends TMessageJSON {
  created_at?: string | number;
}

interface MessageBubbleProps {
  message: TMessageJSON & { created_at?: string | number };
  currentUserId: string;
  hideSenderInfo?: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, currentUserId, hideSenderInfo }) => {
  console.log("Message data:", message);
  const { participants } = useChatStore();
  const isSelf = message.senderId === currentUserId;
  const isEdited = message.updatedAt !== message.sentAt;
  const imageAttachments = message.attachments?.filter(att => att.type === 'image') || [];



  // console.log('msg:', message.text, 'senderId:', message.senderId, 'currentUserId:', currentUserId, 'isSelf:', isSelf);

  const [selectedReaction, setSelectedReaction] = useState<TReaction | null>(null);

  // Find all users who reacted with this emoji
  const getReactionAuthors = (reactionValue: string) => {
    const users = message.reactions
      ?.filter((r) => r.value === reactionValue)
      .map((r) => {
        const p = participants.find((u) => u.id === r.participantUuid);
        return p?.name ?? 'Unknown';
      }) ?? [];
    return Array.from(new Set(users)); // remove duplicates
  };


  // Participant name logic
  let senderName = 'Unknown';
  if (isSelf) {
    senderName = 'You';
  } else {
    const sender = participants.find((p) => p.id === message.senderId);
    if (sender) senderName = sender.name;
  }

  // Timestamp logic
  let date: Date | null = null;
  let raw = (message as any).created_at ?? message.timestamp;
  if (typeof raw === 'string') {
    // Try ISO string
    date = new Date(raw);
  } else if (typeof raw === 'number') {
    // Heuristic: if it's 10 digits, treat as seconds; if 13, ms
    if (raw > 1e12) {
      date = new Date(raw);
    } else {
      date = new Date(raw * 1000);
    }
  }
  // Fallback
  if (!date || isNaN(date.getTime())) {
    date = new Date();
  }

  // Format as hh:mm A
  let time = '';
  try {
    time = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch (e) {
    time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <View style={[styles.container, isSelf ? styles.selfContainer : styles.otherContainer]}>
      {!isSelf && !hideSenderInfo && (
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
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
        <View style={[styles.bubble, isSelf ? styles.selfBubble : styles.otherBubble]}>

          {message.text ? (
            <Text style={styles.messageText}>{message.text}</Text>
          ) : null}
          {imageAttachments.map((img) => (
            <Image
              key={img.uuid}
              source={{ uri: img.url }}
              style={styles.imageAttachment}
              resizeMode="cover"
            />
          ))}

          <View style={styles.timestampRow}>
            <Text style={styles.timestamp}>{time}</Text>
            {isEdited && <Text style={styles.editedLabel}>(edited)</Text>}
          </View>
        </View>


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
  container: {
    marginVertical: 4,
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  selfContainer: {
    alignItems: 'flex-end',
  },
  otherContainer: {
    alignItems: 'flex-start',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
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
  bubble: {
    maxWidth: '80%',
    padding: 10,
    borderRadius: 16,
    marginBottom: 2,
  },
  selfBubble: {
    backgroundColor: '#cce6ff',
    borderTopRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: '#eee',
    borderTopLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    color: '#222',
  },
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
  reactionsRow: {
  flexDirection: 'row',
  marginTop: 4,
  gap: 4,
  flexWrap: 'wrap',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    minWidth: 200,
    elevation: 5,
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
  imageAttachment: {
  width: 200,
  height: 200,
  borderRadius: 10,
  marginTop: 8,
}
});

export default MessageBubble; 