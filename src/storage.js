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

export const DEFAULT_MY_DAYS = [2, 3, 4, 5];

// Which day tab to open: today's Test day if you're going, else your next day, else the saved one.
export function pickDay(myDays, saved) {
  const today = testDayToday();
  if (today) return myDays.find((d) => d >= today) ?? myDays[myDays.length - 1];
  return myDays.includes(saved) ? saved : myDays[0];
}

export function initialState() {
  return {
    version: 1,
    day: pickDay(DEFAULT_MY_DAYS, 2),
    myDays: DEFAULT_MY_DAYS, // the days you're at the ground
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
    // Saves from before "My days" existed: going Days 2–5, so clear anything on Day 1.
    let myDays = Array.isArray(s.myDays) && s.myDays.length ? [...s.myDays].sort() : null;
    if (!myDays) { myDays = DEFAULT_MY_DAYS; base.days[1] = emptyDay(); }
    return {
      ...base,
      day: pickDay(myDays, s.day),
      myDays,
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
