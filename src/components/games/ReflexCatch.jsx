import { useEffect, useRef, useState } from 'react';
import { buzz } from '../../game.js';

const TRIES = 3;

// Take turns on one phone: wait for the ball, then catch it as fast as you can.
// Tapping too early is a dropped catch. Best of 3 each; fastest catch wins.
export default function ReflexCatch({ g, opp, up, record }) {
  const r = g.reflex;
  const [phase, setPhase] = useState('idle'); // idle | wait | go | result
  const [ms, setMs] = useState(null);
  const timer = useRef(); const shown = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!r) {
    return (
      <div className="stack">
        <div className="card">
          <h3>Fastest hands wins</h3>
          <p className="sub">Wait for the ball, then tap to catch it. Tap too early and you've dropped it. {TRIES} goes each, and your best catch counts.</p>
          <button className="btn primary wide" onClick={() => up((x) => { x.reflex = { turn: 'me', tries: { me: [], them: [] } }; })}>▶ Start</button>
        </div>
      </div>
    );
  }

  const who = r.turn;
  const name = who === 'me' ? 'You' : opp;
  const best = (arr) => { const ok = arr.filter((t) => t != null); return ok.length ? Math.min(...ok) : null; };
  const doneAll = r.tries.me.length >= TRIES && r.tries.them.length >= TRIES;

  const start = () => {
    setPhase('wait'); setMs(null);
    timer.current = setTimeout(() => { shown.current = performance.now(); setPhase('go'); }, 1200 + Math.random() * 2800);
  };
  const tap = () => {
    if (phase === 'wait') {
      clearTimeout(timer.current); buzz(120); setMs(null); setPhase('result');
      up((x) => { x.reflex.tries[who].push(null); });
    } else if (phase === 'go') {
      const t = Math.round(performance.now() - shown.current);
      buzz(25); setMs(t); setPhase('result');
      up((x) => { x.reflex.tries[who].push(t); });
    }
  };
  const after = () => {
    setPhase('idle');
    if (r.tries[who].length >= TRIES && who === 'me') up((x) => { x.reflex.turn = 'them'; });
  };

  if (doneAll && phase !== 'result') {
    const a = best(r.tries.me), b = best(r.tries.them);
    const res = a == null && b == null ? 'd' : b == null || (a != null && a < b) ? 'w' : a == null || b < a ? 'l' : 'd';
    return (
      <div className="stack">
        <div className="card score-card">
          <div className="verdict">{res === 'w' ? '🏆 Safe hands! You win' : res === 'l' ? `${opp} wins` : '🤝 Dead heat'}</div>
          <div className="hc-final"><span>You <b>{a ?? '—'}</b>{a != null && 'ms'}</span><span>{opp} <b>{b ?? '—'}</b>{b != null && 'ms'}</span></div>
        </div>
        <button className="btn primary wide" onClick={() => { record('reflex', res, a, b); up((x) => { x.reflex = null; }); }}>Save result & play again</button>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="hc-score">
        {['me', 'them'].map((w) => (
          <div key={w} className={w === who ? 'on' : ''}>
            <small>{w === 'me' ? 'You' : opp}</small>
            <b>{best(r.tries[w]) ?? '—'}</b>
            <small>best ms · {r.tries[w].length}/{TRIES}</small>
          </div>
        ))}
      </div>

      {phase === 'idle' && (
        <div className="card center">
          <div className="result-line">{name}: go {r.tries[who].length + 1} of {TRIES}</div>
          {who === 'them' && r.tries.them.length === 0 && <p className="sub">Pass the phone to {opp}.</p>}
          <button className="btn primary wide" onClick={start}>I'm ready</button>
        </div>
      )}

      {(phase === 'wait' || phase === 'go') && (
        <button className={`reflex-pad ${phase}`} onPointerDown={tap} aria-label={phase === 'go' ? 'Catch!' : 'Wait'}>
          {phase === 'wait' ? <span>Wait for it…</span> : <span className="ball-big" aria-hidden>🔴</span>}
          {phase === 'go' && <b>CATCH!</b>}
        </button>
      )}

      {phase === 'result' && (
        <div className={`card center reveal ${ms == null ? 'out' : ''}`}>
          <div className="reveal-big">{ms == null ? 'Dropped!' : `${ms} ms`}</div>
          <p className="sub">{ms == null ? 'Too early, wait for the ball.' : ms < 250 ? 'Cat-like reflexes 🐈' : ms < 350 ? 'Safe hands 🧤' : 'Bit slow, the ball’s gone for four'}</p>
          <button className="btn primary wide" onClick={after}>{doneAll ? 'See who won' : 'Continue'}</button>
        </div>
      )}
      <button className="btn ghost wide" onClick={() => { if (confirm('Abandon this game?')) { clearTimeout(timer.current); setPhase('idle'); up((x) => { x.reflex = null; }); } }}>Abandon game</button>
    </div>
  );
}
