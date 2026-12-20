import { DAYS, SESSIONS } from './data.js';
import { guessSession, testDayToday } from './clock.js';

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

export function initialState() {
  return {
    version: 1,
    day: testDayToday() || 1,
    session: guessSession(),
    theme: 'sun',
    custom: [],          // the player's own bingo squares
    group: null,         // { code, name } when playing against mates
    reminders: { on: true, water: null, sun: null },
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
    return {
      ...base,
      day: testDayToday() || s.day || 1,
      theme: s.theme || 'sun',
      custom: Array.isArray(s.custom) ? s.custom : [],
      group: s.group || null,
      reminders: { ...base.reminders, ...(s.reminders || {}) }
    };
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
