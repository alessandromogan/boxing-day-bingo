import { useCallback, useEffect, useRef, useState } from 'react';
import { load, save, emptyDay } from './storage.js';
import { DAYS, SESSIONS } from './data.js';
import { confetti } from './confetti.js';
import { buzz } from './game.js';
import { breakStatus } from './clock.js';
import Reminders from './components/Reminders.jsx';
import Sheet from './components/Sheet.jsx';
import Bingo from './components/Bingo.jsx';
import Predictions from './components/Predictions.jsx';
import Quickfire from './components/Quickfire.jsx';
import DayLog from './components/DayLog.jsx';
import Stumps from './components/Stumps.jsx';

const TABS = [
  { id: 'bingo', label: 'Bingo', icon: '🎱' },
  { id: 'predict', label: 'Predict', icon: '🔮' },
  { id: 'quick', label: 'Next Ball', icon: '⚡' },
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

  const day = state.days[state.day];
  const showSession = tab === 'bingo' || tab === 'predict';
  const props = { day, dayNum: state.day, session: state.session, updateDay, notify, app: state, set };
  const clock = breakStatus(new Date(now));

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
        <nav className="days" aria-label="Test day">
          {DAYS.map((d) => (
            <button key={d} className={d === state.day ? 'on' : ''} aria-pressed={d === state.day}
              onClick={() => set((n) => { n.day = d; })}>
              Day {d}
            </button>
          ))}
        </nav>
        <button className="clock" onClick={() => notify('Scheduled: 10:30 start · lunch 12:30 · tea 15:10 · stumps 17:30')}>
          <span aria-hidden>{clock.icon}</span> {clock.text}
        </button>
      </header>
      <Reminders reminders={state.reminders} now={now} set={set} />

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
        {tab === 'quick' && <Quickfire {...props} />}
        {tab === 'log' && <DayLog {...props} />}
        {tab === 'stumps' && <Stumps {...props} resetDay={() => set((n) => { n.days[n.day] = emptyDay(); })} />}
      </main>

      {settings && (
        <Sheet title="⚙️ Settings" onClose={() => setSettings(false)}>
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
          <p className="hint left">Break countdown uses the scheduled MCG times (Melbourne time). Rain or slow over rates can move them.</p>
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
