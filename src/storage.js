import { DAYS, SESSIONS, POOL, RENAMED, REMOVED } from './data.js';
import { seededShuffle, shuffle, newCard, groupSquares, sameSquares } from './game.js';
import { guessSession, testDayToday, setScheduleOverrides } from './clock.js';
import { emptyGames } from './games/logic.js';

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

// Fix cards dealt by an older version: rename squares in place, and swap dropped squares for
// ones not already on that day's cards. Marks are kept. Mates cards get the same swap for
// everyone (seeded by the game code), so their squares still match.
export function fixOldCards(days) {
  for (const dn of DAYS) {
    const day = days[dn];
    for (const s of SESSIONS) {
      const card = day.bingo[s.id];
      if (!card) continue;
      card.cells = card.cells.map((c) => RENAMED[c] || c);
      card.cells.forEach((c, i) => {
        const repeat = card.cells.indexOf(c) !== i; // a rename that landed on a square already there
        if (!REMOVED.includes(c) && !repeat) return;
        const used = new Set(card.group ? card.cells : SESSIONS.flatMap((x) => day.bingo[x.id]?.cells || []));
        const options = POOL.filter((p) => !used.has(p));
        const pick = card.group ? seededShuffle(options, `${card.group}|day${dn}|${s.id}|${c}`)[0] : shuffle(options)[0];
        if (pick) card.cells[i] = pick;
      });
    }
  }
}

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
    games: emptyGames(),
    schedule: {},        // per-day session time overrides, e.g. { 3: { start: 600, ... } }
    days: Object.fromEntries(DAYS.map((d) => [d, emptyDay()]))
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const s = JSON.parse(raw);
    setScheduleOverrides(s.schedule);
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
    fixOldCards(base.days);
    // Mates cards with nothing ticked yet: re-deal so they match what everyone on the code gets now.
    if (s.group?.code) {
      for (const d of DAYS) for (const ses of SESSIONS) {
        const c = base.days[d].bingo[ses.id];
        const untouched = c && c.marked.filter(Boolean).length === 1;
        if (untouched && c.group === s.group.code && !sameSquares(c.cells, groupSquares(c.group, d, ses.id))) {
          base.days[d].bingo[ses.id] = newCard({ group: s.group, day: d, session: ses.id });
        }
      }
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
      reminders: { ...base.reminders, ...(s.reminders || {}) },
      schedule: s.schedule && typeof s.schedule === 'object' ? s.schedule : {},
      session: guessSession(),
      games: { ...base.games, ...(s.games || {}), tally: { ...base.games.tally, ...(s.games?.tally || {}) } }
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
