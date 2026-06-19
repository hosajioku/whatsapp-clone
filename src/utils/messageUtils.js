export const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const createMessage = (conversationId, senderId, text, type = 'text', replyTo = null) => {
  return {
    id: generateId(),
    conversationId,
    senderId,
    text,
    type,
    fileUrl: null,
    fileName: null,
    fileSize: null,
    timestamp: new Date().toISOString(),
    status: 'sent',
    replyTo,
    reactions: [],
    starred: false,
    deleted: false,
  };
};

export const createConversation = (participants, isGroup = false, groupName = null) => {
  return {
    id: generateId(),
    participants,
    isGroup,
    groupName,
    groupAvatar: isGroup
      ? `https://ui-avatars.com/api/?name=${encodeURIComponent(groupName || 'G')}&background=random&color=fff&size=128`
      : null,
    groupDescription: isGroup ? '' : null,
    lastMessage: null,
    unreadCount: 0,
    pinned: false,
    muted: false,
    mutedUntil: null,
    archived: false,
    typing: [],
    createdAt: new Date().toISOString(),
  };
};

export const getOtherParticipants = (conversation, userId) => {
  return conversation.participants.filter(p => p !== userId);
};

export const sortConversations = (conversations) => {
  return [...conversations].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    const aTime = a.lastMessage
      ? new Date(a.lastMessage.timestamp).getTime()
      : new Date(a.createdAt).getTime();
    const bTime = b.lastMessage
      ? new Date(b.lastMessage.timestamp).getTime()
      : new Date(b.createdAt).getTime();
    return bTime - aTime;
  });
};
