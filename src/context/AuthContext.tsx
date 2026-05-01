'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Session, User } from '@/types/auth';
import {
  getUsers,
  saveUsers,
  getSession,
  saveSession,
  clearSession,
} from '@/lib/storage';

type AuthContextType = {
  session: Session | null;
  isLoading: boolean;
  signup: (email: string, password: string) => { success: boolean; error?: string };
  login: (email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = getSession();
    setSession(stored);
    setIsLoading(false);
  }, []);

  function signup(email: string, password: string): { success: boolean; error?: string } {
    const users = getUsers();
    const exists = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (exists) {
      return { success: false, error: 'User already exists' };
    }

    const newUser: User = {
      id: uuidv4(),
      email,
      password,
      createdAt: new Date().toISOString(),
    };
    saveUsers([...users, newUser]);

    const newSession: Session = { userId: newUser.id, email: newUser.email };
    saveSession(newSession);
    setSession(newSession);

    return { success: true };
  }

  function login(email: string, password: string): { success: boolean; error?: string } {
    const users = getUsers();
    const user = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password
    );

    if (!user) {
      return { success: false, error: 'Invalid email or password' };
    }

    const newSession: Session = { userId: user.id, email: user.email };
    saveSession(newSession);
    setSession(newSession);

    return { success: true };
  }

  function logout() {
    clearSession();
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{ session, isLoading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
