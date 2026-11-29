import type { QuestionResult } from './types';

/** One emoji per question: green on clue 1, yellow on 2, orange on 3, black if missed. */
export function emojiGrid(results: readonly QuestionResult[]): string {
  return results.map((r) => (!r.correct ? '⬛' : r.clueIndex === 0 ? '🟩' : r.clueIndex === 1 ? '🟨' : '🟧')).join('');
}

export function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function dailyShareText(o: {
  date: string;
  grid: string;
  correct: number;
  total: number;
  score: number;
  streak: number;
  url: string;
}): string {
  const lines = [
    `Saan ’Yarn? Daily · ${formatDate(o.date)}`,
    `${o.grid} ${o.correct}/${o.total} · ${o.score.toLocaleString('en-US')} pts`,
  ];
  if (o.streak > 1) lines.push(`🔥 ${o.streak}-day streak`);
  lines.push(o.url);
  return lines.join('\n');
}

/** Uses the native share sheet when there is one, otherwise copies to the clipboard. */
export async function shareText(text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return 'shared';
    }
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
}

export function appUrl(): string {
  return typeof location === 'undefined' ? '' : location.origin + location.pathname;
}
