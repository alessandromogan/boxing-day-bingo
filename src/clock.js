// Everything time-related runs on Melbourne time, whatever the phone is set to.
const fmt = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'Australia/Melbourne', hourCycle: 'h23',
  hour: 'numeric', minute: 'numeric', month: 'numeric', day: 'numeric'
});

export function melbourne(date = new Date()) {
  const p = Object.fromEntries(fmt.formatToParts(date).map((x) => [x.type, x.value]));
  const h = Number(p.hour) % 24;
  return { mins: h * 60 + Number(p.minute), month: Number(p.month), date: Number(p.day) };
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

const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m} min`);

export function breakStatus(date = new Date()) {
  const t = melbourne(date).mins;
  const S = SCHEDULE;
  if (t < S.start) return { icon: '🏏', text: `Play starts in ${dur(S.start - t)}` };
  if (t < S.lunch) return { icon: '🍽️', text: `Lunch in ${dur(S.lunch - t)}` };
  if (t < S.resume1) return { icon: '🍽️', text: `Lunch · play resumes in ${dur(S.resume1 - t)}` };
  if (t < S.tea) return { icon: '☕', text: `Tea in ${dur(S.tea - t)}` };
  if (t < S.resume2) return { icon: '☕', text: `Tea · play resumes in ${dur(S.resume2 - t)}` };
  if (t < S.stumps) return { icon: '🏁', text: `Stumps in ${dur(S.stumps - t)}` };
  return { icon: '🌙', text: 'Stumps · play starts 10:30 tomorrow' };
}

export const duringPlayHours = (date = new Date()) => {
  const t = melbourne(date).mins;
  return t >= SCHEDULE.start - 30 && t < SCHEDULE.stumps + 15;
};
