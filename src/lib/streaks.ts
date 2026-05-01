export function calculateCurrentStreak(
  completions: string[],
  today?: string
): number {
  const todayStr = today ?? new Date().toISOString().split('T')[0];

  const unique = Array.from(new Set(completions));
  unique.sort();

  if (!unique.includes(todayStr)) {
    return 0;
  }

  let streak = 0;
  let current = new Date(todayStr + 'T00:00:00Z');

  while (true) {
    const dateStr = current.toISOString().split('T')[0];
    if (unique.includes(dateStr)) {
      streak++;
      current.setUTCDate(current.getUTCDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}
