import { useEffect, useState } from 'react';
import { clockStatus, splitTime, hms, scheduleFor, scheduleText, hhmm, testDayToday } from '../clock.js';

// Ticks on the second boundary so the seconds change exactly when the phone's clock does.
function useSecond() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let id;
    const tick = () => { setNow(new Date()); id = setTimeout(tick, 1000 - (Date.now() % 1000) + 5); };
    tick();
    const wake = () => { clearTimeout(id); tick(); };
    document.addEventListener('visibilitychange', wake);
    return () => { clearTimeout(id); document.removeEventListener('visibilitychange', wake); };
  }, []);
  return now;
}

const pad = (n) => String(n).padStart(2, '0');

export default function Clock({ notify, firstDay = 1 }) {
  const st = clockStatus(useSecond(), firstDay);
  const info = () => notify(scheduleText(testDayToday() || firstDay));

  if (st.kind === 'countdown') {
    const t = splitTime(st.remaining);
    const label = st.day === 1 ? 'Boxing Day' : `Day ${st.day}, ${25 + st.day} Dec`;
    const units = [['DAYS', t.days], ['HRS', t.hours], ['MIN', t.mins], ['SEC', t.secs]];
    return (
      <button className="countdown" onClick={info}
        aria-label={`${t.days} days, ${t.hours} hours, ${t.mins} minutes until ${label}`}>
        <span className="cd-units" aria-hidden>
          {units.map(([label, v], i) => (
            <span key={label} className="cd-unit"><b>{i === 0 ? v : pad(v)}</b><small>{label}</small></span>
          ))}
        </span>
        <span className="cd-label" aria-hidden>until {label} 🏏 first ball {hhmm(scheduleFor(st.day).start)}</span>
      </button>
    );
  }
  return (
    <button className="clock" onClick={info}>
      <span aria-hidden>{st.icon}</span> {st.label}{st.kind === 'break' && <> <b className="tick">{hms(st.remaining)}</b></>}
    </button>
  );
}
