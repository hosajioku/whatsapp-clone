export const demoUsers = [
  {
    id: 'user1',
    name: 'Alice',
    avatar: 'https://ui-avatars.com/api/?name=Alice&background=random&color=fff&size=128',
    status: 'Hey there! I am using WhatsApp',
    isOnline: true,
    lastSeen: new Date().toISOString(),
    phone: '+1 (555) 0101',
    about: 'Software developer & coffee enthusiast',
  },
  {
    id: 'user2',
    name: 'Bob',
    avatar: 'https://ui-avatars.com/api/?name=Bob&background=random&color=fff&size=128',
    status: 'Busy',
    isOnline: false,
    lastSeen: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    phone: '+1 (555) 0102',
    about: 'Building the future, one line at a time',
  },
  {
    id: 'user3',
    name: 'Charlie',
    avatar: 'https://ui-avatars.com/api/?name=Charlie&background=random&color=fff&size=128',
    status: 'At the gym 🏋️',
    isOnline: true,
    lastSeen: new Date().toISOString(),
    phone: '+1 (555) 0103',
    about: 'Fitness freak & code ninja',
  },
  {
    id: 'user4',
    name: 'Diana',
    avatar: 'https://ui-avatars.com/api/?name=Diana&background=random&color=fff&size=128',
    status: 'Coding...',
    isOnline: false,
    lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    phone: '+1 (555) 0104',
    about: 'Full-stack developer | Open source contributor',
  },
  {
    id: 'user5',
    name: 'Eve',
    avatar: 'https://ui-avatars.com/api/?name=Eve&background=random&color=fff&size=128',
    status: '📚 Studying',
    isOnline: true,
    lastSeen: new Date().toISOString(),
    phone: '+1 (555) 0105',
    about: 'Computer Science student',
  },
];

export const getUserById = (id) => {
  return demoUsers.find(user => user.id === id) || null;
};
