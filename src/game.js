import { POOL, FREE } from './data.js';

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---- Seeded randomness so mates on the same code get the same squares ----
export function hash(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}
function rng(seed) {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function seededShuffle(arr, seed) {
  const r = rng(seed);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const MAX_CUSTOM_PER_CARD = 8;

/**
 * The 24 squares every mate on `code` gets for a session.
 * Each square is ranked by its own hash, so adding or removing a square from the pool only
 * changes a square or two (rather than reshuffling everything). Sessions don't repeat squares.
 */
export function groupSquares(code, day, session) {
  const c = normaliseCode(code);
  const taken = new Set();
  for (const s of ['morning', 'afternoon', 'evening']) {
    const pick = POOL
      .filter((sq) => !taken.has(sq))
      .map((sq) => [hash(`${c}|day${day}|${s}|${sq}`), sq])
      .sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1))
      .slice(0, 24)
      .map((x) => x[1]);
    if (s === session) return pick;
    pick.forEach((sq) => taken.add(sq));
  }
  return [];
}

// Short code from a card's squares (not their layout): mates with the same check have the same squares.
export function cardCheck(cells) {
  const h = hash(cells.filter((c) => c !== FREE).sort().join('|'));
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return [0, 5, 10, 15].map((sh) => L[(h >>> sh) & 31]).join('');
}

export const sameSquares = (cells, squares) => {
  const a = cells.filter((c) => c !== FREE);
  return a.length === squares.length && squares.every((sq) => a.includes(sq));
};

const withFree = (cells) => { const c = [...cells]; c.splice(12, 0, FREE); return c; };
const blankMarks = () => { const m = Array(25).fill(false); m[12] = true; return m; };

/**
 * Deal a card.
 * - Mates game: every player on the same code gets the same 24 squares for a session,
 *   but each player's own arrangement (seeded by their name), so lines complete differently.
 * - Solo: random squares, preferring ones not on today's other cards, plus up to 8 of your own.
 */
export function newCard({ exclude = [], custom = [], group = null, day = 1, session = 'morning' } = {}) {
  if (group?.code) {
    const code = normaliseCode(group.code);
    const squares = groupSquares(code, day, session);
    const who = (group.name || '').trim().toLowerCase();
    const cells = seededShuffle(squares, `${code}|day${day}|${session}|${who}`);
    return { cells: withFree(cells), marked: blankMarks(), linesCelebrated: 0, fullCelebrated: false, group: code };
  }
  const mine = shuffle(custom).slice(0, MAX_CUSTOM_PER_CARD);
  const fresh = POOL.filter((p) => !exclude.includes(p));
  const pool = fresh.length >= 24 - mine.length ? fresh : POOL;
  const picks = shuffle([...mine, ...shuffle(pool).slice(0, 24 - mine.length)]);
  return { cells: withFree(picks), marked: blankMarks(), linesCelebrated: 0, fullCelebrated: false, group: null };
}

const CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newGroupCode = () => Array.from({ length: 5 }, () => CODE_LETTERS[(Math.random() * CODE_LETTERS.length) | 0]).join('');
export const normaliseCode = (c) => c.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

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

// One number to compare with mates at stumps.
export const SCORING = { line: 10, fullHouse: 30, correctCall: 2 };
export function dayScore({ totalLines, fullHouses, preds, qf }) {
  const bingo = totalLines * SCORING.line + fullHouses * SCORING.fullHouse;
  const predictions = preds.reduce((a, p) => a + (p.scored ? p.score : 0), 0);
  const quick = qf.correct * SCORING.correctCall;
  return { bingo, predictions, quick, total: bingo + predictions + quick };
}
