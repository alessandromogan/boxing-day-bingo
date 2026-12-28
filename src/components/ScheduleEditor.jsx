import { useEffect, useState } from 'react';
import { SCHEDULE_KEYS, scheduleFor, defaultSchedule, validSchedule, testDayToday } from '../clock.js';

const LABELS = { start: 'Play starts', lunch: 'Lunch', resume1: 'Play resumes', tea: 'Tea', resume2: 'Play resumes', stumps: 'Stumps' };
const toStr = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const toMin = (s) => { const [h, m] = (s || '').split(':').map(Number); return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : NaN; };

export default function ScheduleEditor({ state, set, notify }) {
  const days = state.myDays;
  const today = testDayToday();
  const [day, setDay] = useState(days.includes(today) ? today : days[0]);
  const [draft, setDraft] = useState(() => toDraft(scheduleFor(day)));
  const [err, setErr] = useState('');
  useEffect(() => { setDraft(toDraft(scheduleFor(day))); setErr(''); }, [day, state.schedule]);

  const parsed = Object.fromEntries(SCHEDULE_KEYS.map((k) => [k, toMin(draft[k])]));
  const custom = !!state.schedule?.[day];
  const save = (which) => {
    if (!validSchedule(parsed)) { setErr('Each time needs to be later than the one above it.'); return; }
    set((n) => { n.schedule = { ...(n.schedule || {}) }; for (const d of which) n.schedule[d] = { ...parsed }; });
    notify(which.length > 1 ? 'Times saved for all your days' : `Times saved for Day ${day}`);
  };

  return (
    <div className="switch-row col">
      <span><b>Session times</b><small>Used by the break countdown. Change them if the day's times are different.</small></span>
      <div className="day-picks" style={{ gridTemplateColumns: `repeat(${days.length}, 1fr)` }}>
        {days.map((d) => (
          <button key={d} className={d === day ? 'on' : ''} aria-pressed={d === day} onClick={() => setDay(d)}>
            Day {d}<small>{state.schedule?.[d] ? 'custom' : `${25 + d} Dec`}</small>
          </button>
        ))}
      </div>
      <div className="times">
        {SCHEDULE_KEYS.map((k) => (
          <label key={k} className="time-row">
            <span>{LABELS[k]}</span>
            <input type="time" step="300" value={draft[k]} onChange={(e) => { setErr(''); setDraft({ ...draft, [k]: e.target.value }); }} />
          </label>
        ))}
      </div>
      {err && <p className="err">{err}</p>}
      <button className="btn primary wide" onClick={() => save([day])}>Save for Day {day}</button>
      {days.length > 1 && <button className="btn ghost wide" onClick={() => save(days)}>Save for all my days</button>}
      {custom && (
        <button className="link" onClick={() => { set((n) => { const s = { ...(n.schedule || {}) }; delete s[day]; n.schedule = s; }); setDraft(toDraft(defaultSchedule(day))); notify(`Day ${day} back to the usual times`); }}>
          Reset Day {day} to the usual times
        </button>
      )}
    </div>
  );
}

const toDraft = (sch) => Object.fromEntries(SCHEDULE_KEYS.map((k) => [k, toStr(sch[k])]));
