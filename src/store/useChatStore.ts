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
  isLoading: boolean;
  isLoadingMessages: boolean;
  isLoadingParticipants: boolean;
  isLoadingInfo: boolean;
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
  isLoading: false,
  isLoadingMessages: false,
  isLoadingParticipants: false,
  isLoadingInfo: false,

  fetchInfo: async () => {
    set({ isLoadingInfo: true });
    try {
      const res = await api.get('/info');
      const newSessionUuid = res.data.sessionUuid;
      const prevSessionUuid = await AsyncStorage.getItem(SESSION_UUID_KEY);
      if (prevSessionUuid !== newSessionUuid) {
        await AsyncStorage.multiRemove([MESSAGES_KEY, PARTICIPANTS_KEY]);
      }
      await AsyncStorage.setItem(SESSION_UUID_KEY, newSessionUuid);
      set({ sessionUuid: newSessionUuid });
    } catch (error) {
      console.error('Failed to fetch session info:', error);
      // Keep existing sessionUuid if fetch fails
    } finally {
      set({ isLoadingInfo: false });
    }
  },

  fetchAllMessages: async () => {
    set({ isLoadingMessages: true });
    try {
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
    } catch (error) {
      console.error('Failed to fetch messages:', error);
      // Keep existing messages if fetch fails
    } finally {
      set({ isLoadingMessages: false });
    }
  },

  fetchParticipants: async () => {
    set({ isLoadingParticipants: true });
    try {
      const res = await api.get<any[]>('/participants/all');
      const participants = res.data.map((p) => ({
        id: p.uuid,
        name: p.name,
      }));
      set({ participants, lastUpdateTime: Date.now() });
    } catch (error) {
      console.error('Failed to fetch participants:', error);
      // Keep existing participants if fetch fails
    } finally {
      set({ isLoadingParticipants: false });
    }
  },

  hydrateFromStorage: async () => {
    set({ isLoading: true });
    try {
      const [messages, participants] = await Promise.all([
        AsyncStorage.getItem(MESSAGES_KEY),
        AsyncStorage.getItem(PARTICIPANTS_KEY),
      ]);
      set({
        messages: messages ? JSON.parse(messages) : [],
        participants: participants ? JSON.parse(participants) : [],
      });
    } catch (error) {
      console.error('Failed to hydrate from storage:', error);
      // Set empty arrays if storage read fails
      set({
        messages: [],
        participants: [],
      });
    } finally {
      set({ isLoading: false });
    }
  },

  persistToStorage: async () => {
    try {
      const { messages, participants } = get();
      await Promise.all([
        AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(messages)),
        AsyncStorage.setItem(PARTICIPANTS_KEY, JSON.stringify(participants)),
      ]);
    } catch (error) {
      console.error('Failed to persist to storage:', error);
      // Storage write failures are logged but don't crash the app
    }
  },
})); 