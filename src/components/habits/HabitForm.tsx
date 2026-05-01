'use client';

import React, { useState, FormEvent } from 'react';
import { validateHabitName } from '@/lib/validators';
import { Habit } from '@/types/habit';

type HabitFormProps = {
  initialHabit?: Habit;
  onSave: (name: string, description: string) => void;
  onCancel: () => void;
};

export default function HabitForm({ initialHabit, onSave, onCancel }: HabitFormProps) {
  const [name, setName] = useState(initialHabit?.name ?? '');
  const [description, setDescription] = useState(initialHabit?.description ?? '');
  const [nameError, setNameError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validation = validateHabitName(name);
    if (!validation.valid) {
      setNameError(validation.error);
      return;
    }
    setNameError(null);
    onSave(validation.value, description.trim());
  }

  return (
    <form
      data-testid="habit-form"
      onSubmit={handleSubmit}
      className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-5 space-y-4"
    >
      <h2 className="text-white font-semibold text-lg">
        {initialHabit ? 'Edit Habit' : 'New Habit'}
      </h2>

      <div>
        <label htmlFor="habit-name" className="block text-sm font-medium text-slate-300 mb-1.5">
          Habit name <span className="text-red-400">*</span>
        </label>
        <input
          id="habit-name"
          data-testid="habit-name-input"
          type="text"
          value={name}
          onChange={(e) => { setName(e.target.value); if (nameError) setNameError(null); }}
          placeholder="e.g. Drink Water"
          maxLength={70}
          className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 transition-all"
        />
        {nameError && (
          <p role="alert" className="text-red-400 text-xs mt-1.5">{nameError}</p>
        )}
      </div>

      <div>
        <label htmlFor="habit-description" className="block text-sm font-medium text-slate-300 mb-1.5">
          Description <span className="text-slate-500 font-normal">(optional)</span>
        </label>
        <textarea
          id="habit-description"
          data-testid="habit-description-input"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Why is this habit important to you?"
          className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 transition-all resize-none"
        />
      </div>

      <div>
        <label htmlFor="habit-frequency" className="block text-sm font-medium text-slate-300 mb-1.5">
          Frequency
        </label>
        <select
          id="habit-frequency"
          data-testid="habit-frequency-select"
          defaultValue="daily"
          className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-400/50 transition-all"
        >
          <option value="daily">Daily</option>
        </select>
      </div>

      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          data-testid="habit-save-button"
          className="flex-1 bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-semibold rounded-xl px-4 py-2.5 transition-all duration-150"
        >
          {initialHabit ? 'Save changes' : 'Create habit'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-xl px-4 py-2.5 transition-all duration-150"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}