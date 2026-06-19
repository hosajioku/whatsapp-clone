const ago = (minutes) => new Date(Date.now() - minutes * 60 * 1000).toISOString();

const CONV = {
  AB: 'conv_alice_bob',
  AC: 'conv_alice_charlie',
  AD: 'conv_alice_diana',
  BC: 'conv_bob_charlie',
  CB: 'conv_coding_buddies',
  DE: 'conv_diana_eve',
  DB: 'conv_diana_bob',
  EC: 'conv_eve_charlie',
  AE: 'conv_alice_eve',
};

const M = (id, conv, sender, text, mins, opts = {}) => ({
  id,
  conversationId: conv,
  senderId: sender,
  text,
  type: opts.type || 'text',
  fileUrl: opts.fileUrl || null,
  fileName: opts.fileName || null,
  fileSize: opts.fileSize || null,
  timestamp: ago(mins),
  status: opts.status || 'read',
  replyTo: opts.replyTo || null,
  reactions: opts.reactions || [],
  starred: opts.starred || false,
  deleted: false,
});

const msgsAB = [
  M('m_ab_1', CONV.AB, 'user2', "Hey Alice! How's it going?", 120),
  M('m_ab_2', CONV.AB, 'user1', "Hey Bob! I'm good, just working on some code. You?", 118),
  M('m_ab_3', CONV.AB, 'user2', 'Same here, just finished a project. Want to grab coffee later?', 115),
  M('m_ab_4', CONV.AB, 'user1', 'Sure! What time?', 113),
  M('m_ab_5', CONV.AB, 'user2', 'How about 5pm?', 110),
  M('m_ab_6', CONV.AB, 'user1', 'Sounds good! Meet you at the usual place.', 108),
  M('m_ab_7', CONV.AB, 'user2', 'Great! See you then 😊', 105, { reactions: [{ emoji: '👍', userId: 'user1' }] }),
  M('m_ab_8', CONV.AB, 'user1', "By the way, did you see the new JavaScript framework that just dropped?", 60),
  M('m_ab_9', CONV.AB, 'user2', 'No, which one?', 58),
  M('m_ab_10', CONV.AB, 'user1', "It's called... actually I forgot the name 😅", 55),
  M('m_ab_11', CONV.AB, 'user2', 'Haha typical 😂', 52),
  M('m_ab_12', CONV.AB, 'user1', "Hey! I remember now, it's Svelte 5", 50, { replyTo: 'm_ab_11' }),
  M('m_ab_13', CONV.AB, 'user2', "Oh yeah, I've heard about it. Looks promising!", 45),
  M('m_ab_14', CONV.AB, 'user1', 'Check out this article I found', 40, { type: 'image', fileUrl: 'https://picsum.photos/400/300?random=1', fileName: 'article-screenshot.jpg', fileSize: 245000, starred: true }),
  M('m_ab_15', CONV.AB, 'user2', 'Nice, thanks for sharing!', 35),
];

const msgsAC = [
  M('m_ac_1', CONV.AC, 'user3', 'Hey Alice, are you coming to the meetup tonight?', 200),
  M('m_ac_2', CONV.AC, 'user1', "Hey Charlie! Yes, I'll be there. What time does it start?", 198),
  M('m_ac_3', CONV.AC, 'user3', "Starts at 7pm. I'll save you a seat!", 195),
  M('m_ac_4', CONV.AC, 'user1', 'Perfect, thanks! See you there 🎉', 193),
  M('m_ac_5', CONV.AC, 'user3', 'Here\'s the presentation file for reference', 180, { type: 'file', fileUrl: 'https://example.com/presentation.pdf', fileName: 'meetup-slides.pdf', fileSize: 2400000 }),
  M('m_ac_6', CONV.AC, 'user1', 'Got it, thanks!', 178),
  M('m_ac_7', CONV.AC, 'user3', 'Also, can you review my code when you get a chance?', 120),
  M('m_ac_8', CONV.AC, 'user1', 'Sure, send it over!', 118),
  M('m_ac_9', CONV.AC, 'user3', "Thanks! I'll send it tomorrow morning", 115),
];

const msgsAD = [
  M('m_ad_1', CONV.AD, 'user4', 'Alice! I need your help with something', 300),
  M('m_ad_2', CONV.AD, 'user1', "What's up Diana?", 298),
  M('m_ad_3', CONV.AD, 'user4', "I'm trying to set up React Native but running into issues", 295),
  M('m_ad_4', CONV.AD, 'user1', "Oh I can help with that! What error are you getting?", 290),
  M('m_ad_5', CONV.AD, 'user4', "It's a metro bundler error. I'll send a screenshot", 288, { type: 'image', fileUrl: 'https://picsum.photos/400/300?random=3', fileName: 'error-screenshot.png', fileSize: 320000 }),
  M('m_ad_6', CONV.AD, 'user1', 'Ah I see the issue. You need to clear the cache and rebuild', 285),
  M('m_ad_7', CONV.AD, 'user4', 'That worked! Thanks so much Alice! 🙏', 280),
  M('m_ad_8', CONV.AD, 'user1', 'No problem! Happy coding 😊', 278),
];

const msgsBC = [
  M('m_bc_1', CONV.BC, 'user2', 'Hey Charlie, are you going to the coding meetup?', 400),
  M('m_bc_2', CONV.BC, 'user3', "Yeah man! Wouldn't miss it", 398),
  M('m_bc_3', CONV.BC, 'user2', 'Awesome, we should carpool', 395),
  M('m_bc_4', CONV.BC, 'user3', "Good idea. I'll pick you up at 6:30", 393),
  M('m_bc_5', CONV.BC, 'user2', 'Perfect, see you then!', 390),
];

const msgsCB = [
  M('m_cb_1', CONV.CB, 'user1', "Hey everyone! How's the project going?", 500),
  M('m_cb_2', CONV.CB, 'user2', 'Going well! I finished the backend API', 498),
  M('m_cb_3', CONV.CB, 'user3', "Nice! I'm almost done with the frontend components", 495),
  M('m_cb_4', CONV.CB, 'user1', "Great work team! Let's aim to merge by Friday", 490),
  M('m_cb_5', CONV.CB, 'user2', 'Here\'s the API documentation', 480, { type: 'file', fileUrl: 'https://example.com/api-docs.pdf', fileName: 'api-documentation.pdf', fileSize: 1500000 }),
  M('m_cb_6', CONV.CB, 'user3', "Thanks Bob! I'll integrate it tomorrow", 475),
  M('m_cb_7', CONV.CB, 'user1', "Don't forget to pull the latest changes", 200),
  M('m_cb_8', CONV.CB, 'user2', 'Already done! Running tests now', 195),
  M('m_cb_9', CONV.CB, 'user3', 'Tests are passing on my end too ✅', 190, { reactions: [{ emoji: '👍', userId: 'user1' }] }),
  M('m_cb_10', CONV.CB, 'user1', "Excellent! We're on track for the deadline 🚀", 185, { reactions: [{ emoji: '🎉', userId: 'user2' }, { emoji: '🔥', userId: 'user3' }] }),
];

const msgsDE = [
  M('m_de_1', CONV.DE, 'user4', 'Hey Eve! Are you free this weekend?', 600),
  M('m_de_2', CONV.DE, 'user5', "Hi Diana! Yes, I'm free. What's up?", 598),
  M('m_de_3', CONV.DE, 'user4', 'Want to study together for the exam?', 595),
  M('m_de_4', CONV.DE, 'user5', "Sure! Let's meet at the library at 10am", 590),
];

const msgsDB = [
  M('m_db_1', CONV.DB, 'user2', 'Hey Diana, do you have the API documentation?', 800),
  M('m_db_2', CONV.DB, 'user4', 'Hey Bob! Yes, I will send it over', 798, { replyTo: 'm_db_1' }),
  M('m_db_3', CONV.DB, 'user4', 'Here you go, let me know if you need anything', 795, { type: 'file', fileUrl: 'https://example.com/api-specs.pdf', fileName: 'api-specs.pdf', fileSize: 890000 }),
];

const msgsEC = [
  M('m_ec_1', CONV.EC, 'user3', 'Hey Eve, did you finish the assignment?', 900),
  M('m_ec_2', CONV.EC, 'user5', 'Almost done! Just need to review one more section', 898),
  M('m_ec_3', CONV.EC, 'user3', 'Cool, let me know if you need any help', 895),
];

const msgsAE = [
  M('m_ae_1', CONV.AE, 'user5', 'Hi Alice! I wanted to ask about your career advice', 1100),
  M('m_ae_2', CONV.AE, 'user1', 'Hey Eve! Sure, what do you need help with?', 1098),
  M('m_ae_3', CONV.AE, 'user5', "I'm thinking about specializing in AI/ML. What do you think?", 1095),
  M('m_ae_4', CONV.AE, 'user1', "That's a great field! I'd recommend starting with Andrew Ng's course", 1090),
];

export const demoMessages = {
  [CONV.AB]: msgsAB,
  [CONV.AC]: msgsAC,
  [CONV.AD]: msgsAD,
  [CONV.BC]: msgsBC,
  [CONV.CB]: msgsCB,
  [CONV.DE]: msgsDE,
  [CONV.DB]: msgsDB,
  [CONV.EC]: msgsEC,
  [CONV.AE]: msgsAE,
};

const getLastMessage = (messages) => {
  if (!messages || messages.length === 0) return null;
  const last = messages[messages.length - 1];
  let displayText = last.text;
  if (last.type === 'image') displayText = '📷 Image';
  else if (last.type === 'file') displayText = '📎 File';
  else if (last.type === 'voice') displayText = '🎵 Voice message';
  return {
    senderId: last.senderId,
    text: displayText,
    timestamp: last.timestamp,
    status: last.status,
  };
};

export const demoConversations = [
  {
    id: CONV.AB,
    participants: ['user1', 'user2'],
    isGroup: false,
    groupName: null,
    groupAvatar: null,
    groupDescription: null,
    lastMessage: getLastMessage(msgsAB),
    unreadCount: 0,
    pinned: true,
    muted: false,
    mutedUntil: null,
    archived: false,
    typing: [],
    createdAt: ago(7200),
  },
  {
    id: CONV.AC,
    participants: ['user1', 'user3'],
    isGroup: false,
    groupName: null,
    groupAvatar: null,
    groupDescription: null,
    lastMessage: getLastMessage(msgsAC),
    unreadCount: 0,
    pinned: false,
    muted: false,
    mutedUntil: null,
    archived: false,
    typing: [],
    createdAt: ago(7200),
  },
  {
    id: CONV.AD,
    participants: ['user1', 'user4'],
    isGroup: false,
    groupName: null,
    groupAvatar: null,
    groupDescription: null,
    lastMessage: getLastMessage(msgsAD),
    unreadCount: 0,
    pinned: false,
    muted: false,
    mutedUntil: null,
    archived: false,
    typing: [],
    createdAt: ago(7200),
  },
  {
    id: CONV.BC,
    participants: ['user2', 'user3'],
    isGroup: false,
    groupName: null,
    groupAvatar: null,
    groupDescription: null,
    lastMessage: getLastMessage(msgsBC),
    unreadCount: 0,
    pinned: false,
    muted: false,
    mutedUntil: null,
    archived: false,
    typing: [],
    createdAt: ago(7200),
  },
  {
    id: CONV.CB,
    participants: ['user1', 'user2', 'user3'],
    isGroup: true,
    groupName: 'Coding Buddies',
    groupAvatar: 'https://ui-avatars.com/api/?name=Coding+Buddies&background=random&color=fff&size=128',
    groupDescription: 'A group for coding enthusiasts!',
    lastMessage: getLastMessage(msgsCB),
    unreadCount: 2,
    pinned: false,
    muted: false,
    mutedUntil: null,
    archived: false,
    typing: [],
    createdAt: ago(10000),
  },
  {
    id: CONV.DE,
    participants: ['user4', 'user5'],
    isGroup: false,
    groupName: null,
    groupAvatar: null,
    groupDescription: null,
    lastMessage: getLastMessage(msgsDE),
    unreadCount: 0,
    pinned: false,
    muted: false,
    mutedUntil: null,
    archived: false,
    typing: [],
    createdAt: ago(7200),
  },
  {
    id: CONV.DB,
    participants: ['user4', 'user2'],
    isGroup: false,
    groupName: null,
    groupAvatar: null,
    groupDescription: null,
    lastMessage: getLastMessage(msgsDB),
    unreadCount: 0,
    pinned: false,
    muted: true,
    mutedUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    archived: false,
    typing: [],
    createdAt: ago(7200),
  },
  {
    id: CONV.EC,
    participants: ['user5', 'user3'],
    isGroup: false,
    groupName: null,
    groupAvatar: null,
    groupDescription: null,
    lastMessage: getLastMessage(msgsEC),
    unreadCount: 0,
    pinned: false,
    muted: false,
    mutedUntil: null,
    archived: false,
    typing: [],
    createdAt: ago(7200),
  },
  {
    id: CONV.AE,
    participants: ['user1', 'user5'],
    isGroup: false,
    groupName: null,
    groupAvatar: null,
    groupDescription: null,
    lastMessage: getLastMessage(msgsAE),
    unreadCount: 1,
    pinned: false,
    muted: false,
    mutedUntil: null,
    archived: false,
    typing: [],
    createdAt: ago(7200),
  },
];

export const getConversationsForUser = (userId) => {
  return demoConversations.filter(conv => conv.participants.includes(userId));
};

export const getMessagesForConversation = (convId) => {
  return demoMessages[convId] || [];
};
