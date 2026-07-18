'use client';

import React from 'react';
import { UserProvider } from '../context/UserContext';
import Sidebar from './Sidebar';
import UserProfileModal from './UserProfileModal';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 ml-64">
          {children}
        </main>
      </div>
      <UserProfileModal />
    </UserProvider>
  );
}
