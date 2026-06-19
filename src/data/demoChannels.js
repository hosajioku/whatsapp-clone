const ago = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

export const demoChannels = [
  {
    id: 'channel_1',
    name: 'Tech Today',
    description: 'Latest in technology and innovation',
    avatar: null,
    subscribers: 258000,
    verified: true,
    category: 'Technology',
    followed: true,
    updates: [
      {
        id: 'cu_1',
        text: 'New quantum computing breakthrough could revolutionize drug discovery. Researchers achieved 1000+ qubit stability for the first time.',
        timestamp: ago(2),
        imageUrl: null,
      },
      {
        id: 'cu_2',
        text: '🚀 SpaceX successfully launches next-gen communication satellites. Global internet coverage expected by 2027.',
        timestamp: ago(8),
        imageUrl: null,
      },
    ],
  },
  {
    id: 'channel_2',
    name: 'World News Network',
    description: 'Breaking news from around the globe',
    avatar: null,
    subscribers: 1840000,
    verified: true,
    category: 'News',
    followed: true,
    updates: [
      {
        id: 'cu_3',
        text: '⚡ G7 summit concludes with landmark climate agreement. Nations pledge 60% emission reduction by 2035.',
        timestamp: ago(4),
        imageUrl: null,
      },
    ],
  },
  {
    id: 'channel_3',
    name: 'Sports Central',
    description: 'Live scores, highlights, and analysis',
    avatar: null,
    subscribers: 920000,
    verified: true,
    category: 'Sports',
    followed: false,
    updates: [
      {
        id: 'cu_4',
        text: '🏆 Champions League semi-final results are in! Defending champions advance to the final after a stunning 3-1 victory.',
        timestamp: ago(12),
        imageUrl: null,
      },
      {
        id: 'cu_5',
        text: 'Transfer window update: Star midfielder signs record-breaking 5-year deal worth $120M.',
        timestamp: ago(24),
        imageUrl: null,
      },
    ],
  },
  {
    id: 'channel_4',
    name: 'Music Weekly',
    description: 'New releases, artist interviews, and concert dates',
    avatar: null,
    subscribers: 675000,
    verified: false,
    category: 'Entertainment',
    followed: false,
    updates: [
      {
        id: 'cu_6',
        text: '🎵 Album of the summer drops this Friday! Pre-save now for exclusive behind-the-scenes content.',
        timestamp: ago(6),
        imageUrl: null,
      },
    ],
  },
  {
    id: 'channel_5',
    name: 'Health & Wellness',
    description: 'Tips for a healthier life',
    avatar: null,
    subscribers: 415000,
    verified: true,
    category: 'Health',
    followed: true,
    updates: [
      {
        id: 'cu_7',
        text: '🧘 New study reveals 10 minutes of daily meditation reduces stress by 44%. Start with these simple exercises.',
        timestamp: ago(16),
        imageUrl: null,
      },
      {
        id: 'cu_8',
        text: '🥗 Mediterranean diet ranked #1 for heart health for 7th consecutive year. Here is what to eat.',
        timestamp: ago(36),
        imageUrl: null,
      },
      {
        id: 'cu_9',
        text: '💪 Simple home workout routine: No equipment needed. 15 minutes a day for visible results in 30 days.',
        timestamp: ago(48),
        imageUrl: null,
      },
    ],
  },
];
