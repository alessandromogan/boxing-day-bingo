import { POOL, FREE } from './data.js';

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newCard(exclude = []) {
  // Prefer moments not already on today's other cards.
  const fresh = POOL.filter((p) => !exclude.includes(p));
  const pool = fresh.length >= 24 ? fresh : POOL;
  const picks = shuffle(pool).slice(0, 24);
  picks.splice(12, 0, FREE);
  const marked = Array(25).fill(false);
  marked[12] = true;
  return { cells: picks, marked, linesCelebrated: 0, fullCelebrated: false };
}

export const LINES = [
  ...[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => r * 5 + c)),
  ...[0, 1, 2, 3, 4].map((c) => [0, 1, 2, 3, 4].map((r) => r * 5 + c)),
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20]
];

export const completedLines = (marked) => LINES.filter((l) => l.every((i) => marked[i]));

export function bingoStats(card) {
  if (!card) return { marked: 0, lines: 0, full: false };
  const lines = completedLines(card.marked).length;
  return {
    marked: card.marked.filter(Boolean).length - 1, // exclude free square
    lines,
    full: card.marked.every(Boolean)
  };
}

export function scorePrediction(p) {
  const { pred, actual } = p;
  const runDiff = Math.abs(Number(pred.runs) - Number(actual.runs));
  const runs = Math.round(40 * Math.max(0, 1 - runDiff / 50));
  const wkDiff = Math.abs(Number(pred.wickets) - Number(actual.wickets));
  const wickets = [25, 15, 6][wkDiff] ?? 0;
  const nextOut = pred.nextOut.trim() && actual.nextOutHit ? 20 : 0;
  const wildcard = pred.wildcard.trim() && actual.wildcardHit ? 15 : 0;
  return { runs, wickets, nextOut, wildcard, total: runs + wickets + nextOut + wildcard };
}

export function quickfireStats(qf) {
  const n = qf.history.length;
  const correct = qf.history.filter((h) => h.g === h.r).length;
  return { n, correct, acc: n ? Math.round((correct / n) * 100) : 0, streak: qf.streak, best: qf.best };
}

export const timeStamp = (t) =>
  new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

export const buzz = (p = 15) => {
  try { navigator.vibrate?.(p); } catch { /* ignore */ }
};
