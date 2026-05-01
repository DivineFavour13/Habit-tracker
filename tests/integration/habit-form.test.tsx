import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

const mockPush = vi.fn();
const mockReplace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

import { AuthProvider } from '../../src/context/AuthContext';
import { HabitsProvider } from '../../src/context/HabitsContext';
import HabitList from '../../src/components/habits/HabitList';
import { Session } from '../../src/types/auth';
import { Habit } from '../../src/types/habit';

function seedSession(userId = 'user-1', email = 'test@example.com') {
  const session: Session = { userId, email };
  localStorageMock.setItem('habit-tracker-session', JSON.stringify(session));
}

function seedHabits(habits: Habit[]) {
  localStorageMock.setItem('habit-tracker-habits', JSON.stringify(habits));
}

function renderHabitList() {
  return render(
    <AuthProvider>
      <HabitsProvider>
        <HabitList />
      </HabitsProvider>
    </AuthProvider>
  );
}

const today = new Date().toISOString().split('T')[0];

describe('habit form', () => {
  beforeEach(() => {
    localStorageMock.clear();
    mockPush.mockClear();
    mockReplace.mockClear();
    seedSession();
  });

  it('shows a validation error when habit name is empty', async () => {
    const user = userEvent.setup();
    renderHabitList();

    await user.click(screen.getByTestId('create-habit-button'));
    await waitFor(() => screen.getByTestId('habit-form'));
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Habit name is required');
    });
  });

  it('creates a new habit and renders it in the list', async () => {
    const user = userEvent.setup();
    renderHabitList();

    await user.click(screen.getByTestId('create-habit-button'));
    await waitFor(() => screen.getByTestId('habit-form'));

    await user.type(screen.getByTestId('habit-name-input'), 'Drink Water');
    await user.type(screen.getByTestId('habit-description-input'), 'Stay hydrated all day');
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => {
      expect(screen.getByTestId('habit-card-drink-water')).toBeInTheDocument();
    });

    const habits = JSON.parse(localStorageMock.getItem('habit-tracker-habits') ?? '[]');
    expect(habits).toHaveLength(1);
    expect(habits[0].name).toBe('Drink Water');
    expect(habits[0].frequency).toBe('daily');
  });

  it('edits an existing habit and preserves immutable fields', async () => {
    const user = userEvent.setup();

    const existingHabit: Habit = {
      id: 'habit-original-id',
      userId: 'user-1',
      name: 'Read Books',
      description: 'Read daily',
      frequency: 'daily',
      createdAt: '2024-01-01T00:00:00.000Z',
      completions: [today],
    };
    seedHabits([existingHabit]);

    renderHabitList();
    await waitFor(() => screen.getByTestId('habit-card-read-books'));

    await user.click(screen.getByTestId('habit-edit-read-books'));
    await waitFor(() => screen.getByTestId('habit-form'));

    const nameInput = screen.getByTestId('habit-name-input');
    await user.clear(nameInput);
    await user.type(nameInput, 'Read Novels');
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => {
      expect(screen.getByTestId('habit-card-read-novels')).toBeInTheDocument();
    });

    const habits = JSON.parse(localStorageMock.getItem('habit-tracker-habits') ?? '[]');
    expect(habits[0].id).toBe('habit-original-id');
    expect(habits[0].userId).toBe('user-1');
    expect(habits[0].createdAt).toBe('2024-01-01T00:00:00.000Z');
    expect(habits[0].completions).toContain(today);
  });

  it('deletes a habit only after explicit confirmation', async () => {
    const user = userEvent.setup();

    const existingHabit: Habit = {
      id: 'habit-del-id',
      userId: 'user-1',
      name: 'Exercise',
      description: '',
      frequency: 'daily',
      createdAt: '2024-01-01T00:00:00.000Z',
      completions: [],
    };
    seedHabits([existingHabit]);

    renderHabitList();
    await waitFor(() => screen.getByTestId('habit-card-exercise'));

    await user.click(screen.getByTestId('habit-delete-exercise'));
    await waitFor(() => {
      expect(screen.getByTestId('confirm-delete-button')).toBeInTheDocument();
    });

    expect(screen.getByTestId('habit-card-exercise')).toBeInTheDocument();

    await user.click(screen.getByTestId('confirm-delete-button'));

    await waitFor(() => {
      expect(screen.queryByTestId('habit-card-exercise')).not.toBeInTheDocument();
    });

    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
  });

  it('toggles completion and updates the streak display', async () => {
    const user = userEvent.setup();

    const existingHabit: Habit = {
      id: 'habit-tog-id',
      userId: 'user-1',
      name: 'Meditate',
      description: '',
      frequency: 'daily',
      createdAt: '2024-01-01T00:00:00.000Z',
      completions: [],
    };
    seedHabits([existingHabit]);

    renderHabitList();
    await waitFor(() => screen.getByTestId('habit-card-meditate'));

    const streakEl = screen.getByTestId('habit-streak-meditate');
    expect(streakEl).toHaveTextContent('0');

    await user.click(screen.getByTestId('habit-complete-meditate'));
    await waitFor(() => {
      expect(screen.getByTestId('habit-streak-meditate')).toHaveTextContent('1');
    });

    await user.click(screen.getByTestId('habit-complete-meditate'));
    await waitFor(() => {
      expect(screen.getByTestId('habit-streak-meditate')).toHaveTextContent('0');
    });
  });
});