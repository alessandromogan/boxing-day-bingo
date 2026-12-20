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

// Scheduled MCG Test hours. Rain, slow over rates and the like can shift these.
const T = (h, m) => h * 60 + m;
export const SCHEDULE = { start: T(10, 30), lunch: T(12, 30), resume1: T(13, 10), tea: T(15, 10), resume2: T(15, 30), stumps: T(17, 30) };

export function guessSession(date = new Date()) {
  const { mins } = melbourne(date);
  if (mins < SCHEDULE.lunch + 20) return 'morning';
  if (mins < SCHEDULE.tea + 10) return 'afternoon';
  return 'evening';
}

// Boxing Day Test runs 26–30 December: Day 1 is the 26th.
export function testDayToday(date = new Date()) {
  const { month, date: d } = melbourne(date);
  return month === 12 && d >= 26 && d <= 30 ? d - 25 : null;
}

// First ball of the Boxing Day Test: 10:30 on 26 Dec in Melbourne. Melbourne is always on
// daylight time (UTC+11) in December, so that's 23:30 UTC on the 25th.
const firstBall = (year) => Date.UTC(year, 11, 25, 23, 30);
// Day 5 stumps: 17:30 on 30 Dec = 06:30 UTC on the 30th.
const testOver = (year) => Date.UTC(year, 11, 30, 6, 30);

/**
 * What the header clock shows right now:
 * - before your first day (or after the Test ends): a countdown to your first day's first ball
 * - during the Test: the next scheduled break, with seconds remaining
 */
export function clockStatus(date = new Date(), firstDay = 1) {
  const now = date.getTime();
  const { year, secs: t } = melbourne(date);
  // Count down to the first ball of the first day you're going.
  const start = (y) => firstBall(y) + (firstDay - 1) * 86400000;
  const thisYear = start(year);
  if (now < thisYear || now >= testOver(year)) {
    const target = now < thisYear ? thisYear : start(year + 1);
    return { kind: 'countdown', day: firstDay, remaining: Math.max(0, Math.floor((target - now) / 1000)) };
  }
  const S = Object.fromEntries(Object.entries(SCHEDULE).map(([k, m]) => [k, m * 60]));
  const at = (icon, label, until) => ({ kind: 'break', icon, label, remaining: until - t });
  if (t < S.start) return at('🏏', 'Play starts in', S.start);
  if (t < S.lunch) return at('🍽️', 'Lunch in', S.lunch);
  if (t < S.resume1) return at('🍽️', 'Lunch · play resumes in', S.resume1);
  if (t < S.tea) return at('☕', 'Tea in', S.tea);
  if (t < S.resume2) return at('☕', 'Tea · play resumes in', S.resume2);
  if (t < S.stumps) return at('🏁', 'Stumps in', S.stumps);
  return { kind: 'done', icon: '🌙', label: 'Stumps · play starts 10:30 tomorrow' };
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
  return t >= SCHEDULE.start - 30 && t < SCHEDULE.stumps + 15;
};
