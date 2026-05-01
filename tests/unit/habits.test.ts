import { describe, it, expect } from 'vitest';
import { toggleHabitCompletion } from '../../src/lib/habits';
import { Habit } from '../../src/types/habit';

const baseHabit: Habit = {
  id: 'habit-1',
  userId: 'user-1',
  name: 'Drink Water',
  description: 'Stay hydrated',
  frequency: 'daily',
  createdAt: '2024-01-01T00:00:00.000Z',
  completions: [],
};

describe('toggleHabitCompletion', () => {
  it('adds a completion date when the date is not present', () => {
    const date = '2024-06-15';
    const result = toggleHabitCompletion(baseHabit, date);
    expect(result.completions).toContain(date);
    expect(result.completions).toHaveLength(1);
  });

  it('removes a completion date when the date already exists', () => {
    const date = '2024-06-15';
    const habit: Habit = { ...baseHabit, completions: [date] };
    const result = toggleHabitCompletion(habit, date);
    expect(result.completions).not.toContain(date);
    expect(result.completions).toHaveLength(0);
  });

  it('does not mutate the original habit object', () => {
    const date = '2024-06-15';
    const originalCompletions = [...baseHabit.completions];
    toggleHabitCompletion(baseHabit, date);
    expect(baseHabit.completions).toEqual(originalCompletions);
  });

  it('does not return duplicate completion dates', () => {
    const date = '2024-06-15';
    const habitWithDuplicates: Habit = { ...baseHabit, completions: [date, date] };
    const removed = toggleHabitCompletion(habitWithDuplicates, date);
    const unique = new Set(removed.completions);
    expect(unique.size).toBe(removed.completions.length);

    const added = toggleHabitCompletion(baseHabit, date);
    const uniqueAdded = new Set(added.completions);
    expect(uniqueAdded.size).toBe(added.completions.length);
  });
});