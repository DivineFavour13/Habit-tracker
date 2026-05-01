'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Habit } from '@/types/habit';
import { getHabits, saveHabits } from '@/lib/storage';
import { toggleHabitCompletion } from '@/lib/habits';
import { useAuth } from './AuthContext';

type HabitsContextType = {
  habits: Habit[];
  createHabit: (name: string, description: string) => void;
  updateHabit: (id: string, name: string, description: string) => void;
  deleteHabit: (id: string) => void;
  toggleCompletion: (id: string, date: string) => void;
};

const HabitsContext = createContext<HabitsContextType | null>(null);

export function HabitsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);

  useEffect(() => {
    if (session) {
      const all = getHabits();
      setHabits(all.filter((h) => h.userId === session.userId));
    } else {
      setHabits([]);
    }
  }, [session]);

  const persistAndSet = useCallback(
    (updater: (prev: Habit[]) => Habit[]) => {
      setHabits((prev) => {
        const userHabits = updater(prev);
        const allHabits = getHabits();
        const others = allHabits.filter((h) => h.userId !== session?.userId);
        saveHabits([...others, ...userHabits]);
        return userHabits;
      });
    },
    [session]
  );

  function createHabit(name: string, description: string) {
    if (!session) return;
    const newHabit: Habit = {
      id: uuidv4(),
      userId: session.userId,
      name,
      description,
      frequency: 'daily',
      createdAt: new Date().toISOString(),
      completions: [],
    };
    persistAndSet((prev) => [...prev, newHabit]);
  }

  function updateHabit(id: string, name: string, description: string) {
    persistAndSet((prev) =>
      prev.map((h) => (h.id === id ? { ...h, name, description } : h))
    );
  }

  function deleteHabit(id: string) {
    persistAndSet((prev) => prev.filter((h) => h.id !== id));
  }

  function toggleCompletion(id: string, date: string) {
    persistAndSet((prev) =>
      prev.map((h) => (h.id === id ? toggleHabitCompletion(h, date) : h))
    );
  }

  return (
    <HabitsContext.Provider value={{ habits, createHabit, updateHabit, deleteHabit, toggleCompletion }}>
      {children}
    </HabitsContext.Provider>
  );
}

export function useHabits() {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error('useHabits must be used within HabitsProvider');
  return ctx;
}
