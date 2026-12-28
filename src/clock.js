// Everything time-related runs on Melbourne time, whatever the phone is set to.
const fmt = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'Australia/Melbourne', hourCycle: 'h23',
  hour: 'numeric', minute: 'numeric', second: 'numeric', month: 'numeric', day: 'numeric', year: 'numeric'
});

export function melbourne(date = new Date()) {
  const p = Object.fromEntries(fmt.formatToParts(date).map((x) => [x.type, x.value]));
  const h = Number(p.hour) % 24;
  const mins = h * 60 + Number(p.minute);
  return { mins, secs: mins * 60 + Number(p.second), month: Number(p.month), date: Number(p.day), year: Number(p.year) };
}

// Scheduled MCG Test hours (minutes after midnight, Melbourne time).
// Day 1: 10:30 start. From Day 2: 10:00 start with lunch still at 12:30 (a longer morning).
// Any day can be changed in Settings; changes are stored as per-day overrides.
const T = (h, m) => h * 60 + m;
export const SCHEDULE_KEYS = ['start', 'lunch', 'resume1', 'tea', 'resume2', 'stumps'];
const DAY1 = { start: T(10, 30), lunch: T(12, 30), resume1: T(13, 10), tea: T(15, 10), resume2: T(15, 30), stumps: T(17, 30) };
const LATER = { ...DAY1, start: T(10, 0) };
export const defaultSchedule = (day = 1) => ({ ...(day >= 2 ? LATER : DAY1) });

let overrides = {};
// Called by the app with the saved per-day times, e.g. { 3: { start: 600, ... } }.
export function setScheduleOverrides(o) { overrides = o || {}; }

export function scheduleFor(day = 1) {
  const o = overrides[day];
  return o && validSchedule(o) ? { ...o } : defaultSchedule(day);
}
export const validSchedule = (sch) =>
  SCHEDULE_KEYS.every((k) => Number.isFinite(sch[k])) && SCHEDULE_KEYS.every((k, i) => i === 0 || sch[k] > sch[SCHEDULE_KEYS[i - 1]]);
export const hhmm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
export function scheduleText(day = 1) {
  const S = scheduleFor(day);
  return `Day ${day}: ${hhmm(S.start)} start · lunch ${hhmm(S.lunch)}–${hhmm(S.resume1)} · tea ${hhmm(S.tea)}–${hhmm(S.resume2)} · stumps ${hhmm(S.stumps)}`;
}

// Boxing Day Test runs 26–30 December: Day 1 is the 26th.
export function testDayToday(date = new Date()) {
  const { month, date: d } = melbourne(date);
  return month === 12 && d >= 26 && d <= 30 ? d - 25 : null;
}

export function guessSession(date = new Date()) {
  const { mins } = melbourne(date);
  const S = scheduleFor(testDayToday(date) || 2);
  if (mins < S.lunch + 20) return 'morning';
  if (mins < S.tea + 10) return 'afternoon';
  return 'evening';
}

// First ball of a given Test day as a UTC instant. Melbourne is always on daylight time
// (UTC+11) in December, so 10:30 on 26 Dec is 23:30 UTC on the 25th.
// Midnight starting a Test day in Melbourne, as a UTC instant (Day 1 = 26 Dec).
const dayStart = (year, day) => Date.UTC(year, 11, 25 + day) - 11 * 3600000;
const firstBall = (year, day = 1) => dayStart(year, day) + scheduleFor(day).start * 60000;
// Day 5 stumps (30 Dec), as a UTC instant.
const testOver = (year) => dayStart(year, 5) + scheduleFor(5).stumps * 60000;

/**
 * What the header clock shows right now:
 * - before your first day (or after the Test ends): a countdown to your first day's first ball
 * - during the Test: the next scheduled break, with seconds remaining
 */
export function clockStatus(date = new Date(), firstDay = 1) {
  const now = date.getTime();
  const { year, secs: t } = melbourne(date);
  // Count down to the first ball of the first day you're going.
  const start = (y) => firstBall(y, firstDay);
  const thisYear = start(year);
  if (now < thisYear || now >= testOver(year)) {
    const target = now < thisYear ? thisYear : start(year + 1);
    return { kind: 'countdown', day: firstDay, remaining: Math.max(0, Math.floor((target - now) / 1000)) };
  }
  const day = testDayToday(date) || 1;
  const S = Object.fromEntries(Object.entries(scheduleFor(day)).map(([k, m]) => [k, m * 60]));
  const at = (icon, label, until) => ({ kind: 'break', icon, label, remaining: until - t });
  if (t < S.start) return at('🏏', 'Play starts in', S.start);
  if (t < S.lunch) return at('🍽️', 'Lunch in', S.lunch);
  if (t < S.resume1) return at('🍽️', 'Lunch · play resumes in', S.resume1);
  if (t < S.tea) return at('☕', 'Tea in', S.tea);
  if (t < S.resume2) return at('☕', 'Tea · play resumes in', S.resume2);
  if (t < S.stumps) return at('🏁', 'Stumps in', S.stumps);
  return { kind: 'done', icon: '🌙', label: `Stumps · play starts ${hhmm(scheduleFor(day + 1).start)} tomorrow` };
}

export function splitTime(total) {
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    mins: Math.floor((total % 3600) / 60),
    secs: total % 60
  };
}

const pad = (n) => String(n).padStart(2, '0');
export function hms(total) {
  const { days, hours, mins, secs } = splitTime(total);
  const h = days * 24 + hours;
  return h > 0 ? `${h}:${pad(mins)}:${pad(secs)}` : `${mins}:${pad(secs)}`;
}

export const duringPlayHours = (date = new Date()) => {
  const t = melbourne(date).mins;
  const S = scheduleFor(testDayToday(date) || 1);
  return t >= S.start - 30 && t < S.stumps + 15;
};
