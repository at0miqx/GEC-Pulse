'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/api';

export interface User {
  _id: string;
  empId: string;
  name: string;
  phase: string;
  stream: string;
  aggregateScore: number;
  assignmentsCompleted: number;
  totalAssignments: number;
  karmaXp: number;
  isFrontrunner: boolean;
  avatarUrl: string;
}

interface UserContextType {
  activeUser: User | null;
  allUsers: User[];
  switchUser: (userId: string) => void;
  loading: boolean;
  viewedUser: User | null;
  setViewedUser: (user: User | null) => void;
}

const UserContext = createContext<UserContextType>({
  activeUser: null,
  allUsers: [],
  switchUser: () => {},
  loading: true,
  viewedUser: null,
  setViewedUser: () => {},
});

export const useUser = () => useContext(UserContext);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewedUser, setViewedUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get('/users');
        const users: User[] = res.data;
        setAllUsers(users);

        // Check localStorage for a saved active user
        const savedUserId = localStorage.getItem('gec-pulse-active-user');
        const savedUser = users.find((u) => u._id === savedUserId);
        setActiveUser(savedUser || users[0] || null);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const switchUser = useCallback(
    (userId: string) => {
      const user = allUsers.find((u) => u._id === userId);
      if (user) {
        setActiveUser(user);
        localStorage.setItem('gec-pulse-active-user', userId);
      }
    },
    [allUsers]
  );

  return (
    <UserContext.Provider value={{ activeUser, allUsers, switchUser, loading, viewedUser, setViewedUser }}>
      {children}
    </UserContext.Provider>
  );
}
