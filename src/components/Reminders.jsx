import { useEffect } from 'react';
import { duringPlayHours, testDayToday } from '../clock.js';

const HOUR = 60 * 60 * 1000;
export const REMINDERS = {
  water: { every: 1 * HOUR, icon: '💧', text: 'Water break: have a drink of water' },
  sun: { every: 2 * HOUR, icon: '🧴', text: 'Sunscreen time: put some on' }
};

// Shows a nudge while the app is open during play. Phones don't run web apps in the
// background, so these only appear when you open the app.
export default function Reminders({ reminders, now, set, myDays }) {
  // Only on the Test days you're at the ground, during play hours.
  const live = reminders.on && myDays.includes(testDayToday(new Date(now))) && duringPlayHours(new Date(now));

  useEffect(() => {
    if (!live) return;
    const stale = (t) => t == null || now - t > 12 * HOUR;
    if (stale(reminders.water) || stale(reminders.sun)) {
      set((n) => {
        // New day: water is fresh, sunscreen is due straight away.
        if (stale(n.reminders.water)) n.reminders.water = now;
        if (stale(n.reminders.sun)) n.reminders.sun = now - REMINDERS.sun.every;
      });
    }
  }, [live, now, reminders.water, reminders.sun, set]);

  if (!live) return null;
  const due = Object.entries(REMINDERS).filter(([k, r]) => reminders[k] != null && now - reminders[k] >= r.every);
  if (!due.length) return null;

  return (
    <div className="reminders" role="status">
      {due.map(([k, r]) => (
        <div key={k} className="reminder">
          <span className="r-icon" aria-hidden>{r.icon}</span>
          <span className="r-text">{r.text}</span>
          <button className="btn primary" onClick={() => set((n) => { n.reminders[k] = Date.now(); })}>Done</button>
        </div>
      ))}
    </div>
  );
}
