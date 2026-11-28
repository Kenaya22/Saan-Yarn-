import type { Province } from './types';

/** Lowercase, strip accents and punctuation, collapse spaces: "Mt. Province" → "mt province". */
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[.'’`-]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const compact = (s: string) => normalize(s).replace(/ /g, '');

function keys(p: Province): string[] {
  return [p.name, ...(p.aliases ?? [])].map(compact);
}

/** Returns the province whose name or alias matches the typed text exactly (ignoring case, accents, spaces). */
export function matchProvince(input: string, pool: readonly Province[]): Province | null {
  const k = compact(input);
  if (!k) return null;
  return pool.find((p) => keys(p).includes(k)) ?? null;
}

/**
 * Autocomplete suggestions: names starting with the input first, then names
 * with a word starting with it, then anything containing it. Aliases count too.
 */
export function suggest(input: string, pool: readonly Province[], limit = 6): Province[] {
  const q = normalize(input);
  if (!q) return [];
  const qc = q.replace(/ /g, '');
  const scored: { p: Province; score: number }[] = [];
  for (const p of pool) {
    const names = [p.name, ...(p.aliases ?? [])].map(normalize);
    let score = Infinity;
    for (const n of names) {
      if (n.startsWith(q) || n.replace(/ /g, '').startsWith(qc)) score = Math.min(score, 0);
      else if (n.split(' ').some((w) => w.startsWith(q))) score = Math.min(score, 1);
      else if (n.includes(q)) score = Math.min(score, 2);
    }
    if (score < Infinity) scored.push({ p, score });
  }
  return scored
    .sort((a, b) => a.score - b.score || a.p.name.localeCompare(b.p.name))
    .slice(0, limit)
    .map((s) => s.p);
}
