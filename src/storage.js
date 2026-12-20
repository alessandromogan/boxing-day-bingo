import { DAYS, SESSIONS } from './data.js';

const KEY = 'boxing-day-bingo:v1';

export const emptyPrediction = () => ({
  pred: { runs: 80, wickets: 2, nextOut: '', wildcard: '' },
  actual: { runs: 80, wickets: 2, nextOutHit: null, wildcardHit: null },
  locked: false,
  scored: false
});

export const emptyDay = () => ({
  bingo: Object.fromEntries(SESSIONS.map((s) => [s.id, null])),
  predictions: Object.fromEntries(SESSIONS.map((s) => [s.id, emptyPrediction()])),
  quickfire: { guess: null, history: [], streak: 0, best: 0 },
  log: []
});

export function guessSession(date = new Date()) {
  // MCG Test hours: 10:30–12:30, 13:10–15:10, 15:30–17:30 (local time).
  const mins = date.getHours() * 60 + date.getMinutes();
  if (mins < 12 * 60 + 50) return 'morning';
  if (mins < 15 * 60 + 20) return 'afternoon';
  return 'evening';
}

export function initialState() {
  return {
    version: 1,
    day: 1,
    session: guessSession(),
    theme: 'sun',
    days: Object.fromEntries(DAYS.map((d) => [d, emptyDay()]))
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const s = JSON.parse(raw);
    const base = initialState();
    // Fill in anything missing (e.g. after an app update).
    for (const d of DAYS) {
      const day = s.days?.[d] || {};
      const fresh = emptyDay();
      base.days[d] = {
        ...fresh,
        ...day,
        bingo: { ...fresh.bingo, ...(day.bingo || {}) },
        predictions: { ...fresh.predictions, ...(day.predictions || {}) },
        quickfire: { ...fresh.quickfire, ...(day.quickfire || {}) },
        log: day.log || []
      };
    }
    return { ...base, day: s.day || 1, theme: s.theme || 'sun', session: guessSession() };
  } catch {
    return initialState();
  }
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: nothing we can do */
  }
}
