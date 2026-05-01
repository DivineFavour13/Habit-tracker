import { describe, it, expect } from 'vitest';
import { calculateCurrentStreak } from '../../src/lib/streaks';

/* MENTOR_TRACE_STAGE3_HABIT_A91 */

describe('calculateCurrentStreak', () => {
  it('returns 0 when completions is empty', () => {
    expect(calculateCurrentStreak([])).toBe(0);
    expect(calculateCurrentStreak([], '2024-01-15')).toBe(0);
  });

  it('returns 0 when today is not completed', () => {
    const today = '2024-06-15';
    const yesterday = '2024-06-14';
    expect(calculateCurrentStreak([yesterday], today)).toBe(0);
    expect(calculateCurrentStreak(['2024-06-10', '2024-06-11'], today)).toBe(0);
  });

  it('returns the correct streak for consecutive completed days', () => {
    const today = '2024-06-15';
    const yesterday = '2024-06-14';
    const twoDaysAgo = '2024-06-13';

    expect(calculateCurrentStreak([today], today)).toBe(1);
    expect(calculateCurrentStreak([today, yesterday], today)).toBe(2);
    expect(calculateCurrentStreak([today, yesterday, twoDaysAgo], today)).toBe(3);
  });

  it('ignores duplicate completion dates', () => {
    const today = '2024-06-15';
    const yesterday = '2024-06-14';
    expect(calculateCurrentStreak([today, today, yesterday, yesterday], today)).toBe(2);
  });

  it('breaks the streak when a calendar day is missing', () => {
    const today = '2024-06-15';
    const twoDaysAgo = '2024-06-13';
    expect(calculateCurrentStreak([today, twoDaysAgo], today)).toBe(1);
    expect(calculateCurrentStreak(['2024-06-10', '2024-06-11', '2024-06-12'], today)).toBe(0);
  });
});