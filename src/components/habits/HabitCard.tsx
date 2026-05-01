'use client';

import React, { useState } from 'react';
import { Habit } from '@/types/habit';
import { getHabitSlug } from '@/lib/slug';
import { calculateCurrentStreak } from '@/lib/streaks';

type HabitCardProps = {
  habit: Habit;
  today: string;
  onToggleComplete: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export default function HabitCard({ habit, today, onToggleComplete, onEdit, onDelete }: HabitCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const slug = getHabitSlug(habit.name);
  const streak = calculateCurrentStreak(habit.completions, today);
  const isCompletedToday = habit.completions.includes(today);

  return (
    <div
      data-testid={`habit-card-${slug}`}
      className={`rounded-2xl border transition-all duration-200 p-4 ${
        isCompletedToday
          ? 'bg-emerald-400/10 border-emerald-400/30'
          : 'bg-slate-800/60 border-slate-700/60'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold text-base truncate ${isCompletedToday ? 'text-emerald-300' : 'text-white'}`}>
            {habit.name}
          </h3>
          {habit.description && (
            <p className="text-slate-400 text-sm mt-0.5 leading-snug line-clamp-2">
              {habit.description}
            </p>
          )}
          <div data-testid={`habit-streak-${slug}`} className="flex items-center gap-1 mt-2">
            <span className="text-lg">🔥</span>
            <span className={`text-sm font-semibold ${streak > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
              {streak} day{streak !== 1 ? 's' : ''} streak
            </span>
          </div>
        </div>

        <button
          data-testid={`habit-complete-${slug}`}
          onClick={onToggleComplete}
          aria-label={isCompletedToday ? `Unmark ${habit.name} as complete` : `Mark ${habit.name} as complete`}
          className={`flex-shrink-0 w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-150 ${
            isCompletedToday
              ? 'bg-emerald-400 border-emerald-400 text-emerald-950'
              : 'border-slate-500 hover:border-emerald-400 text-transparent hover:text-emerald-400'
          }`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </button>
      </div>

      {!showDeleteConfirm ? (
        <div className="flex gap-2 mt-3 pt-3 border-t border-slate-700/50">
          <button
            data-testid={`habit-edit-${slug}`}
            onClick={onEdit}
            className="flex-1 text-xs font-medium text-slate-400 hover:text-white bg-slate-700/40 hover:bg-slate-700 rounded-lg px-3 py-1.5 transition-all"
          >
            Edit
          </button>
          <button
            data-testid={`habit-delete-${slug}`}
            onClick={() => setShowDeleteConfirm(true)}
            className="flex-1 text-xs font-medium text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-lg px-3 py-1.5 transition-all"
          >
            Delete
          </button>
        </div>
      ) : (
        <div className="mt-3 pt-3 border-t border-red-500/30">
          <p className="text-sm text-red-400 mb-2 font-medium">
            Delete &quot;{habit.name}&quot;? This cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              data-testid="confirm-delete-button"
              onClick={onDelete}
              className="flex-1 text-xs font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg px-3 py-1.5 transition-all"
            >
              Yes, delete
            </button>
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="flex-1 text-xs font-medium text-slate-400 hover:text-white bg-slate-700/40 hover:bg-slate-700 rounded-lg px-3 py-1.5 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}