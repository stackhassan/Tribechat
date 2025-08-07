import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import api from '../services/api';
import { TMessageJSON, TParticipant } from '../types';

interface ChatStore {
  messages: TMessageJSON[];
  participants: TParticipant[];
  sessionUuid: string;
  lastUpdateTime: number;
  currentUserId: string;
  fetchInfo: () => Promise<void>;
  fetchAllMessages: () => Promise<void>;
  fetchParticipants: () => Promise<void>;
  hydrateFromStorage: () => Promise<void>;
  persistToStorage: () => Promise<void>;
}

const MESSAGES_KEY = 'tribe_messages';
const PARTICIPANTS_KEY = 'tribe_participants';
const SESSION_UUID_KEY = 'tribe_sessionUuid';

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  participants: [],
  sessionUuid: '',
  lastUpdateTime: 0,
  currentUserId: 'you',

  fetchInfo: async () => {
    const res = await api.get('/info');
    const newSessionUuid = res.data.sessionUuid;
    const prevSessionUuid = await AsyncStorage.getItem(SESSION_UUID_KEY);
    if (prevSessionUuid !== newSessionUuid) {
      await AsyncStorage.multiRemove([MESSAGES_KEY, PARTICIPANTS_KEY]);
    }
    await AsyncStorage.setItem(SESSION_UUID_KEY, newSessionUuid);
    set({ sessionUuid: newSessionUuid });

  },

  fetchAllMessages: async () => {
    const res = await api.get<any[]>('/messages/all');
    // Map API fields to TMessageJSON
    let messages = res.data.map((msg) => ({
      id: msg.uuid,
      text: msg.text,
      senderId: msg.authorUuid,
      timestamp: msg.sentAt,
      sentAt: msg.sentAt,
      updatedAt: msg.updatedAt,
      reactions: msg.reactions ?? [],
      attachments: msg.attachments ?? [],
    }));

    set({ messages, lastUpdateTime: Date.now() });
  },

  fetchParticipants: async () => {
    const res = await api.get<any[]>('/participants/all');
    const participants = res.data.map((p) => ({
      id: p.uuid,
      name: p.name,
    }));
    set({ participants, lastUpdateTime: Date.now() });
  },

  hydrateFromStorage: async () => {
    const [messages, participants] = await Promise.all([
      AsyncStorage.getItem(MESSAGES_KEY),
      AsyncStorage.getItem(PARTICIPANTS_KEY),
    ]);
    set({
      messages: messages ? JSON.parse(messages) : [],
      participants: participants ? JSON.parse(participants) : [],
    });
  },

  persistToStorage: async () => {
    const { messages, participants } = get();
    await Promise.all([
      AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(messages)),
      AsyncStorage.setItem(PARTICIPANTS_KEY, JSON.stringify(participants)),
    ]);
  },
})); 