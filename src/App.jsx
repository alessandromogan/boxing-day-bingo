import { useCallback, useEffect, useRef, useState } from 'react';
import { load, save, emptyDay } from './storage.js';
import { DAYS, SESSIONS } from './data.js';
import { confetti } from './confetti.js';
import { buzz } from './game.js';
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
  const toastTimer = useRef();

  useEffect(() => save(state), [state]);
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
  const props = { day, dayNum: state.day, session: state.session, updateDay, notify };

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <h1>Boxing Day <span>Bingo</span></h1>
          <button
            className="icon-btn"
            aria-label={state.theme === 'night' ? 'Switch to sun mode' : 'Switch to night mode'}
            onClick={() => set((n) => { n.theme = n.theme === 'night' ? 'sun' : 'night'; })}
          >
            {state.theme === 'night' ? '☀️' : '🌙'}
          </button>
        </div>
        <nav className="days" aria-label="Test day">
          {DAYS.map((d) => (
            <button key={d} className={d === state.day ? 'on' : ''} aria-pressed={d === state.day}
              onClick={() => set((n) => { n.day = d; })}>
              Day {d}
            </button>
          ))}
        </nav>
      </header>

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
