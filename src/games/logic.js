import { hash, seededShuffle } from '../game.js';
import { QUIZ } from './quizBank.js';

export const QUIZ_LEN = 10;
export const QUIZ_SECONDS = 20;
const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const newQuizCode = () => Array.from({ length: 4 }, () => L[(Math.random() * L.length) | 0]).join('');
export const cleanQuizCode = (c) => c.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
// Both phones get the same "next" code without having to share a new one.
export const nextQuizCode = (code) => {
  let h = hash(`next|${code}`);
  return Array.from({ length: 4 }, () => { const ch = L[h & 31]; h >>>= 5; return ch; }).join('');
};

// Same code → same questions in the same order, with the same answer order, on every phone.
export function quizFor(code) {
  const c = cleanQuizCode(code);
  return QUIZ
    .map((q) => [hash(`${c}|${q.id}`), q])
    .sort((a, b) => a[0] - b[0] || (a[1].id < b[1].id ? -1 : 1))
    .slice(0, QUIZ_LEN)
    .map(([, q]) => ({ ...q, options: seededShuffle([q.a, ...q.w], `${c}|${q.id}|opts`) }));
}

export const emptyGames = () => ({
  opponent: '',
  tally: { w: 0, l: 0, d: 0 },
  results: [],          // { game, r: 'w'|'l'|'d', me, them, t }
  quiz: null,           // { code, idx, picks: [answer or null], done, oppScore }
  hand: null,
  over: null,
  reflex: null
});

export const GAME_NAMES = { quiz: 'Quiz Duel', hand: 'Hand Cricket', over: 'Over Call', reflex: 'Reflex Catch' };

// Over Call: who wins the over?
// A wicket call is a gamble: if a wicket falls, callers beat non-callers; if not, they lose to
// non-callers. Otherwise the closer runs guess wins. Equal → nobody.
export function overWinner(me, them, actualRuns, wicketFell) {
  const meOk = me.w === wicketFell, themOk = them.w === wicketFell;
  if (me.w !== them.w) {
    if (meOk && !themOk) return 'me';
    if (themOk && !meOk) return 'them';
  }
  const dm = Math.abs(me.runs - actualRuns), dt = Math.abs(them.runs - actualRuns);
  return dm < dt ? 'me' : dt < dm ? 'them' : null;
}
