import React, { createContext, useContext, useState, useCallback } from 'react';
import { USERS } from '../data/mockData';

const AuthContext = createContext(null);

const DEFAULT_USERS = {
  employee: 'EMP001',
  manager: 'MGR001',
  admin: 'ADM001',
};

export function AuthProvider({ children }) {
  const [currentUserId, setCurrentUserId] = useState(DEFAULT_USERS.employee);

  const currentUser = USERS.find(u => u.id === currentUserId) || USERS[0];

  const switchRole = useCallback((role) => {
    setCurrentUserId(DEFAULT_USERS[role] || DEFAULT_USERS.employee);
  }, []);

  const switchUser = useCallback((userId) => {
    setCurrentUserId(userId);
  }, []);

  const isEmployee = currentUser.role === 'employee';
  const isManager = currentUser.role === 'manager';
  const isAdmin = currentUser.role === 'admin';

  return (
    <AuthContext.Provider value={{
      currentUser,
      currentUserId,
      switchRole,
      switchUser,
      isEmployee,
      isManager,
      isAdmin,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
