import React, { createContext, useContext, useReducer, useEffect, useRef, useCallback } from 'react';
import { demoMessages, demoConversations, getMessagesForConversation } from '../data/demoMessages';
import { demoCallLogs } from '../data/demoCalls';
import { demoStatuses } from '../data/demoStatus';
import { demoChannels } from '../data/demoChannels';
import { saveToStorage, loadFromStorage } from '../utils/storage';
import { createMessage, generateId, createConversation } from '../utils/messageUtils';
import { useAuth } from './AuthContext';

const defaultContacts = {
  user1: ['user2', 'user3', 'user4', 'user5'],
  user2: ['user1', 'user3'],
  user3: ['user1', 'user2'],
  user4: ['user1', 'user5'],
  user5: ['user1', 'user4'],
};

const randomReplies = [
  "That's awesome! 😄",
  'Haha, nice one!',
  'Sure, sounds good!',
  'Noted, thanks!',
  "I'll check it out 👍",
  'Great idea!',
  'Perfect, thanks!',
  'Let me think about that...',
  'I agree!',
  'Haha 😂',
  'Interesting... tell me more!',
  'Will do!',
  "Can't wait! 🎉",
  'Count me in!',
  'On it!',
];

const getRandomReply = () => randomReplies[Math.floor(Math.random() * randomReplies.length)];

const initialState = {
  conversations: demoConversations,
  messages: demoMessages,
  activeConversationId: null,
  callLogs: demoCallLogs,
  statuses: demoStatuses,
  channels: demoChannels,
  contacts: defaultContacts,
  pinnedConversations: demoConversations.filter(c => c.pinned).map(c => c.id),
  archivedConversations: demoConversations.filter(c => c.archived).map(c => c.id),
  mutedConversations: {},
  darkMode: loadFromStorage('whatsapp_darkMode', false),
  wallpaper: loadFromStorage('whatsapp_wallpaper', '/default-wallpaper.jpg'),
  searchQuery: '',
  activeTab: 'chats',
  showArchived: false,
};

function chatReducer(state, action) {
  switch (action.type) {
    case 'SET_ACTIVE_CONVERSATION': {
      const convId = action.payload;
      return {
        ...state,
        activeConversationId: convId,
        conversations: state.conversations.map(c =>
          c.id === convId ? { ...c, unreadCount: 0 } : c
        ),
        messages: convId && state.messages[convId]
          ? {
              ...state.messages,
              [convId]: state.messages[convId].map(msg => ({ ...msg, status: 'read' })),
            }
          : state.messages,
      };
    }

    case 'SEND_MESSAGE': {
      const { conversationId, message, currentUserId } = action.payload;
      const existing = state.messages[conversationId] || [];
      const isOwnMessage = message.senderId === currentUserId;
      const isActive = state.activeConversationId === conversationId;
      const shouldIncrement = !isOwnMessage && !isActive;

      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: [...existing, message],
        },
        conversations: state.conversations.map(conv => {
          if (conv.id !== conversationId) return conv;
          let displayText = message.text;
          if (message.type === 'image') displayText = '📷 Image';
          else if (message.type === 'file') displayText = '📎 File';
          else if (message.type === 'voice') displayText = '🎵 Voice message';
          return {
            ...conv,
            lastMessage: {
              senderId: message.senderId,
              text: displayText,
              timestamp: message.timestamp,
              status: message.status,
            },
            unreadCount: conv.unreadCount + (shouldIncrement ? 1 : 0),
          };
        }),
      };
    }

    case 'MARK_DELIVERED': {
      const { conversationId, messageIds } = action.payload;
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: (state.messages[conversationId] || []).map(msg =>
            (messageIds ? messageIds.includes(msg.id) : msg.status === 'sent')
              ? { ...msg, status: 'delivered' }
              : msg
          ),
        },
      };
    }

    case 'MARK_READ': {
      const { conversationId } = action.payload;
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: (state.messages[conversationId] || []).map(msg => ({
            ...msg,
            status: 'read',
          })),
        },
        conversations: state.conversations.map(conv =>
          conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
        ),
      };
    }

    case 'DELETE_MESSAGE': {
      const { conversationId, messageId } = action.payload;
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: (state.messages[conversationId] || []).map(msg =>
            msg.id === messageId ? { ...msg, deleted: true } : msg
          ),
        },
      };
    }

    case 'CLEAR_MESSAGES': {
      const { conversationId } = action.payload;
      const newMessages = { ...state.messages };
      delete newMessages[conversationId];
      return {
        ...state,
        messages: newMessages,
        conversations: state.conversations.map(conv =>
          conv.id === conversationId
            ? { ...conv, lastMessage: null, unreadCount: 0 }
            : conv
        ),
      };
    }

    case 'DELETE_CONVERSATION': {
      const { conversationId } = action.payload;
      const newMessages = { ...state.messages };
      delete newMessages[conversationId];
      return {
        ...state,
        messages: newMessages,
        conversations: state.conversations.filter(c => c.id !== conversationId),
        activeConversationId:
          state.activeConversationId === conversationId ? null : state.activeConversationId,
      };
    }

    case 'REACT_TO_MESSAGE': {
      const { conversationId, messageId, emoji, userId } = action.payload;
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: (state.messages[conversationId] || []).map(msg => {
            if (msg.id !== messageId) return msg;
            const existingIdx = msg.reactions.findIndex(
              r => r.userId === userId && r.emoji === emoji
            );
            if (existingIdx !== -1) {
              return {
                ...msg,
                reactions: msg.reactions.filter((_, i) => i !== existingIdx),
              };
            }
            const filtered = msg.reactions.filter(r => r.userId !== userId);
            return { ...msg, reactions: [...filtered, { emoji, userId }] };
          }),
        },
      };
    }

    case 'TOGGLE_STAR': {
      const { conversationId, messageId } = action.payload;
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: (state.messages[conversationId] || []).map(msg =>
            msg.id === messageId ? { ...msg, starred: !msg.starred } : msg
          ),
        },
      };
    }

    case 'SET_TYPING': {
      const { conversationId, userId, isTyping } = action.payload;
      return {
        ...state,
        conversations: state.conversations.map(conv => {
          if (conv.id !== conversationId) return conv;
          if (isTyping) {
            const existing = conv.typing.filter(id => id !== userId);
            return { ...conv, typing: [...existing, userId] };
          }
          return { ...conv, typing: conv.typing.filter(id => id !== userId) };
        }),
      };
    }

    case 'PIN_CONVERSATION': {
      const updatedConvs = state.conversations.map(conv =>
        conv.id === action.payload.conversationId
          ? { ...conv, pinned: !conv.pinned }
          : conv
      );
      return {
        ...state,
        conversations: updatedConvs,
        pinnedConversations: updatedConvs.filter(c => c.pinned).map(c => c.id),
      };
    }

    case 'ARCHIVE_CONVERSATION': {
      const updatedConvs = state.conversations.map(conv =>
        conv.id === action.payload.conversationId
          ? { ...conv, archived: !conv.archived }
          : conv
      );
      return {
        ...state,
        conversations: updatedConvs,
        archivedConversations: updatedConvs.filter(c => c.archived).map(c => c.id),
        showArchived: false,
      };
    }

    case 'MUTE_CONVERSATION': {
      const { conversationId, mutedUntil } = action.payload;
      const updatedConvs = state.conversations.map(conv =>
        conv.id === conversationId ? { ...conv, muted: true, mutedUntil } : conv
      );
      return {
        ...state,
        conversations: updatedConvs,
        mutedConversations: { ...state.mutedConversations, [conversationId]: mutedUntil },
      };
    }

    case 'UNMUTE_CONVERSATION': {
      const { conversationId } = action.payload;
      const updatedConvs = state.conversations.map(conv =>
        conv.id === conversationId ? { ...conv, muted: false, mutedUntil: null } : conv
      );
      const newMuted = { ...state.mutedConversations };
      delete newMuted[conversationId];
      return {
        ...state,
        conversations: updatedConvs,
        mutedConversations: newMuted,
      };
    }

    case 'SET_DARK_MODE':
      return { ...state, darkMode: action.payload };

    case 'SET_WALLPAPER':
      return { ...state, wallpaper: action.payload };

    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };

    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload };

    case 'TOGGLE_ARCHIVED':
      return { ...state, showArchived: !state.showArchived };

    case 'ADD_STATUS': {
      const { status } = action.payload;
      return { ...state, statuses: [...state.statuses, status] };
    }

    case 'VIEW_STATUS': {
      const { statusId } = action.payload;
      return {
        ...state,
        statuses: state.statuses.map(s =>
          s.id === statusId ? { ...s, viewed: true } : s
        ),
      };
    }

    case 'FOLLOW_CHANNEL': {
      const { channelId } = action.payload;
      return {
        ...state,
        channels: state.channels.map(ch =>
          ch.id === channelId ? { ...ch, followed: !ch.followed } : ch
        ),
      };
    }

    case 'LOAD_MORE_MESSAGES': {
      const { conversationId } = action.payload;
      const currentMessages = state.messages[conversationId] || [];
      const allMessages = demoMessages[conversationId] || [];
      const currentCount = currentMessages.length;
      if (currentCount >= allMessages.length) return state;
      const moreMessages = allMessages.slice(currentCount, currentCount + 20);
      return {
        ...state,
        messages: {
          ...state.messages,
          [conversationId]: [...currentMessages, ...moreMessages],
        },
      };
    }

    case 'CREATE_GROUP': {
      const { conversation } = action.payload;
      return {
        ...state,
        conversations: [...state.conversations, conversation],
        messages: {
          ...state.messages,
          [conversation.id]: [],
        },
      };
    }

    case 'UPDATE_GROUP': {
      const { conversationId, updates } = action.payload;
      return {
        ...state,
        conversations: state.conversations.map(conv =>
          conv.id === conversationId ? { ...conv, ...updates } : conv
        ),
      };
    }

    default:
      return state;
  }
}

const ChatContext = createContext(null);
const ChatDispatchContext = createContext(null);

const useTypingSimulation = (state, dispatch, currentUser) => {
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    if (!currentUser) return;

    const interval = setInterval(() => {
      if (Math.random() > 0.7) return;
      const { conversations } = stateRef.current;
      const candidates = conversations.filter(
        c => c.participants.length > 1 && c.typing.length === 0
      );
      if (candidates.length === 0) return;

      const conv = candidates[Math.floor(Math.random() * candidates.length)];
      const others = conv.participants.filter(p => p !== currentUser.id);
      if (others.length === 0) return;

      const typer = others[Math.floor(Math.random() * others.length)];

      dispatch({
        type: 'SET_TYPING',
        payload: { conversationId: conv.id, userId: typer, isTyping: true },
      });

      const clearTimeoutMs = 3000 + Math.random() * 2000;
      setTimeout(() => {
        dispatch({
          type: 'SET_TYPING',
          payload: { conversationId: conv.id, userId: typer, isTyping: false },
        });
      }, clearTimeoutMs);
    }, 8000);

    return () => clearInterval(interval);
  }, [currentUser, dispatch]);
};

export const ChatProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;

  useTypingSimulation(state, dispatch, currentUser);

  useEffect(() => {
    saveToStorage('whatsapp_darkMode', state.darkMode);
  }, [state.darkMode]);

  useEffect(() => {
    saveToStorage('whatsapp_wallpaper', state.wallpaper);
  }, [state.wallpaper]);

  const sendMessage = useCallback((conversationId, text, type = 'text', replyTo = null) => {
    const user = currentUserRef.current;
    if (!user) return;
    const message = createMessage(conversationId, user.id, text, type, replyTo);
    dispatch({
      type: 'SEND_MESSAGE',
      payload: { conversationId, message, currentUserId: user.id },
    });

    setTimeout(() => {
      dispatch({
        type: 'MARK_DELIVERED',
        payload: { conversationId, messageIds: [message.id] },
      });
    }, 1000);

    const conv = stateRef.current.conversations.find(c => c.id === conversationId);
    if (conv) {
      const others = conv.participants.filter(p => p !== user.id);
      if (others.length > 0) {
        const replyDelay = 2000 + Math.random() * 2000;
        setTimeout(() => {
          if (Math.random() > 0.85) return;
          const sender = others[Math.floor(Math.random() * others.length)];
          const reply = createMessage(conversationId, sender, getRandomReply(), 'text');
          dispatch({
            type: 'SEND_MESSAGE',
            payload: { conversationId, message: reply, currentUserId: user.id },
          });
        }, replyDelay);
      }
    }

    setTimeout(() => {
      if (stateRef.current.activeConversationId !== conversationId) {
        dispatch({ type: 'MARK_READ', payload: { conversationId } });
      }
    }, 3000);
  }, []);

  const deleteMessage = useCallback((conversationId, messageId) => {
    dispatch({ type: 'DELETE_MESSAGE', payload: { conversationId, messageId } });
  }, []);

  const reactToMessage = useCallback((conversationId, messageId, emoji) => {
    if (!currentUser) return;
    dispatch({
      type: 'REACT_TO_MESSAGE',
      payload: { conversationId, messageId, emoji, userId: currentUser.id },
    });
  }, [currentUser]);

  const toggleStar = useCallback((conversationId, messageId) => {
    dispatch({ type: 'TOGGLE_STAR', payload: { conversationId, messageId } });
  }, []);

  const clearMessages = useCallback((conversationId) => {
    dispatch({ type: 'CLEAR_MESSAGES', payload: { conversationId } });
  }, []);

  const deleteConversation = useCallback((conversationId) => {
    dispatch({ type: 'DELETE_CONVERSATION', payload: { conversationId } });
  }, []);

  const pinConversation = useCallback((conversationId) => {
    dispatch({ type: 'PIN_CONVERSATION', payload: { conversationId } });
  }, []);

  const archiveConversation = useCallback((conversationId) => {
    dispatch({ type: 'ARCHIVE_CONVERSATION', payload: { conversationId } });
  }, []);

  const muteConversation = useCallback((conversationId, mutedUntil) => {
    dispatch({ type: 'MUTE_CONVERSATION', payload: { conversationId, mutedUntil } });
  }, []);

  const unmuteConversation = useCallback((conversationId) => {
    dispatch({ type: 'UNMUTE_CONVERSATION', payload: { conversationId } });
  }, []);

  const setTyping = useCallback((conversationId, userId, isTyping) => {
    dispatch({ type: 'SET_TYPING', payload: { conversationId, userId, isTyping } });
  }, []);

  const addStatus = useCallback((status) => {
    dispatch({ type: 'ADD_STATUS', payload: { status } });
  }, []);

  const viewStatus = useCallback((statusId) => {
    dispatch({ type: 'VIEW_STATUS', payload: { statusId } });
  }, []);

  const loadMoreMessages = useCallback((conversationId) => {
    dispatch({ type: 'LOAD_MORE_MESSAGES', payload: { conversationId } });
  }, []);

  const createGroup = useCallback((participants, groupName, groupDescription = '') => {
    const conversation = createConversation(participants, true, groupName);
    conversation.groupDescription = groupDescription;
    conversation.createdAt = new Date().toISOString();
    dispatch({ type: 'CREATE_GROUP', payload: { conversation } });
    return conversation.id;
  }, []);

  const updateGroup = useCallback((conversationId, updates) => {
    dispatch({ type: 'UPDATE_GROUP', payload: { conversationId, updates } });
  }, []);

  const setActiveConversation = useCallback((conversationId) => {
    dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: conversationId });
  }, []);

  const setDarkMode = useCallback((enabled) => {
    dispatch({ type: 'SET_DARK_MODE', payload: enabled });
  }, []);

  const setWallpaper = useCallback((wallpaper) => {
    dispatch({ type: 'SET_WALLPAPER', payload: wallpaper });
  }, []);

  const setSearchQuery = useCallback((query) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
  }, []);

  const setActiveTab = useCallback((tab) => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tab });
  }, []);

  const toggleArchived = useCallback(() => {
    dispatch({ type: 'TOGGLE_ARCHIVED' });
  }, []);

  const value = {
    ...state,
    dispatch,
    sendMessage,
    deleteMessage,
    reactToMessage,
    toggleStar,
    clearMessages,
    deleteConversation,
    pinConversation,
    archiveConversation,
    muteConversation,
    unmuteConversation,
    setTyping,
    addStatus,
    viewStatus,
    loadMoreMessages,
    createGroup,
    updateGroup,
    setActiveConversation,
    setDarkMode,
    setWallpaper,
    setSearchQuery,
    setActiveTab,
    toggleArchived,
  };

  return (
    <ChatDispatchContext.Provider value={dispatch}>
      <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
    </ChatDispatchContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChat must be used within ChatProvider');
  return context;
};

export const useChatDispatch = () => {
  const dispatch = useContext(ChatDispatchContext);
  if (!dispatch) throw new Error('useChatDispatch must be used within ChatProvider');
  return dispatch;
};
