import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { demoUsers, getUserById } from '../data/demoUsers';
import { saveToStorage, loadFromStorage } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState(demoUsers);

  useEffect(() => {
    const savedUserId = loadFromStorage('whatsapp_currentUserId', null);
    if (savedUserId) {
      const user = getUserById(savedUserId);
      if (user) setCurrentUser(user);
    }
  }, []);

  const login = useCallback((userId) => {
    const user = getUserById(userId);
    if (user) {
      setCurrentUser(user);
      saveToStorage('whatsapp_currentUserId', userId);
    }
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    saveToStorage('whatsapp_currentUserId', null);
  }, []);

  const updateProfile = useCallback(({ name, avatar, status }) => {
    setCurrentUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev };
      if (name !== undefined) updated.name = name;
      if (avatar !== undefined) updated.avatar = avatar;
      if (status !== undefined) updated.status = status;
      saveToStorage('whatsapp_currentUserId', updated.id);
      return updated;
    });
    setAllUsers(prev => prev.map(u => {
      if (u.id === currentUser?.id) {
        const updated = { ...u };
        if (name !== undefined) updated.name = name;
        if (avatar !== undefined) updated.avatar = avatar;
        if (status !== undefined) updated.status = status;
        return updated;
      }
      return u;
    }));
  }, [currentUser]);

  const isAuthenticated = currentUser !== null;

  return (
    <AuthContext.Provider value={{ currentUser, allUsers, isAuthenticated, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
