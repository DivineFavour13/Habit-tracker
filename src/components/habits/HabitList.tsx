'use client';

import React, { useState } from 'react';
import { useHabits } from '@/context/HabitsContext';
import HabitCard from './HabitCard';
import HabitForm from './HabitForm';
import { Habit } from '@/types/habit';

export default function HabitList() {
  const { habits, createHabit, updateHabit, deleteHabit, toggleCompletion } = useHabits();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-4">
      {!showCreateForm && !editingHabit && (
        <button
          data-testid="create-habit-button"
          onClick={() => setShowCreateForm(true)}
          className="w-full border-2 border-dashed border-slate-600 hover:border-emerald-400/50 hover:bg-emerald-400/5 rounded-2xl px-4 py-4 text-slate-400 hover:text-emerald-400 font-medium text-sm transition-all duration-150 flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add new habit
        </button>
      )}

      {showCreateForm && (
        <HabitForm
          onSave={(name, description) => {
            createHabit(name, description);
            setShowCreateForm(false);
          }}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {editingHabit && (
        <HabitForm
          initialHabit={editingHabit}
          onSave={(name, description) => {
            updateHabit(editingHabit.id, name, description);
            setEditingHabit(null);
          }}
          onCancel={() => setEditingHabit(null)}
        />
      )}

      {habits.length === 0 && !showCreateForm && (
        <div data-testid="empty-state" className="text-center py-16 text-slate-500">
          <div className="text-5xl mb-4">🌱</div>
          <p className="font-medium text-slate-400">No habits yet</p>
          <p className="text-sm mt-1">Add your first habit to start building streaks.</p>
        </div>
      )}

      {habits.map((habit) => (
        <HabitCard
          key={habit.id}
          habit={habit}
          today={today}
          onToggleComplete={() => toggleCompletion(habit.id, today)}
          onEdit={() => {
            setEditingHabit(habit);
            setShowCreateForm(false);
          }}
          onDelete={() => deleteHabit(habit.id)}
        />
      ))}
    </div>
  );
}