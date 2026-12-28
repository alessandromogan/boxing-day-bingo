import { useCallback, useEffect, useRef, useState } from 'react';
import { load, save, emptyDay } from './storage.js';
import { DAYS, SESSIONS } from './data.js';
import { confetti } from './confetti.js';
import { buzz } from './game.js';
import Clock from './components/Clock.jsx';
import ScheduleEditor from './components/ScheduleEditor.jsx';
import { setScheduleOverrides } from './clock.js';
import Reminders from './components/Reminders.jsx';
import Sheet from './components/Sheet.jsx';
import Bingo from './components/Bingo.jsx';
import Predictions from './components/Predictions.jsx';
import Games from './components/Games.jsx';
import DayLog from './components/DayLog.jsx';
import Stumps from './components/Stumps.jsx';

const TABS = [
  { id: 'bingo', label: 'Bingo', icon: '🎱' },
  { id: 'predict', label: 'Predict', icon: '🔮' },
  { id: 'games', label: 'Games', icon: '🎮' },
  { id: 'log', label: 'Log', icon: '📝' },
  { id: 'stumps', label: 'Stumps', icon: '🏁' }
];

export default function App() {
  const [state, setState] = useState(load);
  const [tab, setTab] = useState('bingo');
  const [toast, setToast] = useState(null);
  const [settings, setSettings] = useState(false);
  const [now, setNow] = useState(Date.now());
  const toastTimer = useRef();

  useEffect(() => save(state), [state]);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, 20000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', state.theme === 'night' ? '#000000' : '#00573F');
  }, [state.theme]);

  const set = useCallback((fn) => setState((s) => { const n = structuredClone(s); fn(n); return n; }), []);
  const updateDay = useCallback((fn) => set((n) => fn(n.days[n.day])), [set]);

  const notify = useCallback((msg, { party, big } = {}) => {
    clearTimeout(toastTimer.current);
    setToast({ msg, big });
    toastTimer.current = setTimeout(() => setToast(null), big ? 3200 : 2000);
    if (party) { confetti({ big }); buzz(big ? [80, 60, 80, 60, 200] : [60, 40, 120]); }
  }, []);

  const toggleDay = (d) => {
    const on = state.myDays.includes(d);
    if (on && state.myDays.length === 1) return notify('Keep at least one day');
    if (on) {
      const used = JSON.stringify(state.days[d]) !== JSON.stringify(emptyDay());
      if (used && !confirm(`Hide Day ${d}? Everything saved for Day ${d} will be cleared.`)) return;
    }
    set((n) => {
      n.myDays = on ? n.myDays.filter((x) => x !== d) : [...n.myDays, d].sort();
      if (on) n.days[d] = emptyDay();
      if (!n.myDays.includes(n.day)) n.day = n.myDays.find((x) => x > d) ?? n.myDays[n.myDays.length - 1];
    });
  };

  setScheduleOverrides(state.schedule); // keep the clock on the saved session times
  const day = state.days[state.day];
  const showSession = tab === 'bingo' || tab === 'predict';
  const props = { day, dayNum: state.day, session: state.session, updateDay, notify, app: state, set };

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <h1>Boxing Day <span>Bingo</span></h1>
          <div className="brand-btns">
            <button
              className="icon-btn"
              aria-label={state.theme === 'night' ? 'Switch to sun mode' : 'Switch to night mode'}
              onClick={() => set((n) => { n.theme = n.theme === 'night' ? 'sun' : 'night'; })}
            >
              {state.theme === 'night' ? '☀️' : '🌙'}
            </button>
            <button className="icon-btn" aria-label="Settings" onClick={() => setSettings(true)}>⚙️</button>
          </div>
        </div>
        <nav className="days" aria-label="Test day" style={{ gridTemplateColumns: `repeat(${state.myDays.length}, 1fr)` }}>
          {state.myDays.map((d) => (
            <button key={d} className={d === state.day ? 'on' : ''} aria-pressed={d === state.day}
              onClick={() => set((n) => { n.day = d; })}>
              Day {d}
            </button>
          ))}
        </nav>
        <Clock notify={notify} firstDay={state.myDays[0]} />
      </header>
      <Reminders reminders={state.reminders} now={now} set={set} myDays={state.myDays} />

      {showSession && (
        <div className="sessions" role="tablist" aria-label="Session">
          {SESSIONS.map((s) => (
            <button key={s.id} role="tab" aria-selected={s.id === state.session}
              className={s.id === state.session ? 'on' : ''}
              onClick={() => set((n) => { n.session = s.id; })}>
              <span aria-hidden>{s.emoji}</span> {s.label}
            </button>
          ))}
        </div>
      )}

      <main className="main">
        {tab === 'bingo' && <Bingo {...props} />}
        {tab === 'predict' && <Predictions {...props} />}
        {tab === 'games' && <Games {...props} />}
        {tab === 'log' && <DayLog {...props} />}
        {tab === 'stumps' && <Stumps {...props} resetDay={() => set((n) => { n.days[n.day] = emptyDay(); })} />}
      </main>

      {settings && (
        <Sheet title="⚙️ Settings" onClose={() => setSettings(false)}>
          <div className="switch-row col">
            <span><b>My days</b><small>The days you're at the ground. Hiding a day clears anything saved for it.</small></span>
            <div className="day-picks">
              {DAYS.map((d) => {
                const on = state.myDays.includes(d);
                return (
                  <button key={d} className={on ? 'on' : ''} aria-pressed={on} onClick={() => toggleDay(d)}>
                    Day {d}<small>{25 + d} Dec</small>
                  </button>
                );
              })}
            </div>
          </div>
          <ScheduleEditor state={state} set={set} notify={notify} />
          <label className="switch-row">
            <span><b>Water & sunscreen reminders</b><small>Water every hour, sunscreen every 2 hours, during play. They pop up while the app is open.</small></span>
            <input type="checkbox" role="switch" checked={state.reminders.on}
              onChange={(e) => set((n) => { n.reminders.on = e.target.checked; })} />
          </label>
          <label className="switch-row">
            <span><b>Night mode</b><small>Black background for the evening session under lights.</small></span>
            <input type="checkbox" role="switch" checked={state.theme === 'night'}
              onChange={(e) => set((n) => { n.theme = e.target.checked ? 'night' : 'sun'; })} />
          </label>
          <p className="hint left">Times are Melbourne time. Rain or slow over rates can move them on the day.</p>
          <p className="hint left">App version <b>{__APP_VERSION__}</b>. Mates should all be on the same version.</p>
        </Sheet>
      )}

      {toast && <div className={`toast ${toast.big ? 'big' : ''}`} role="status">{toast.msg}</div>}

      <nav className="tabbar" aria-label="Sections">
        {TABS.map((t) => (
          <button key={t.id} className={t.id === tab ? 'on' : ''} aria-current={t.id === tab ? 'page' : undefined}
            onClick={() => { setTab(t.id); window.scrollTo(0, 0); }}>
            <span className="ti" aria-hidden>{t.icon}</span>
            <span className="tl">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
