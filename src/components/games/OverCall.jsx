import Stepper from '../Stepper.jsx';
import YesNo from '../YesNo.jsx';
import { overWinner } from '../../games/logic.js';

const TARGET = 5;
const blank = () => ({ me: { runs: 4, w: false }, them: { runs: 4, w: false } });

export default function OverCall({ g, opp, up, record }) {
  const o = g.over;
  if (!o) {
    return (
      <div className="stack">
        <div className="card">
          <h3>Call the next over</h3>
          <p className="sub">Before each over you both guess the runs. Closest guess wins the over. First to {TARGET} overs wins.</p>
          <p className="sub"><b>🎯 Wicket call:</b> a gamble. If a wicket falls, whoever called it wins the over. If none falls, calling one loses it.</p>
          <button className="btn primary wide" onClick={() => up((x) => { x.over = { me: 0, them: 0, n: 1, step: 'call', calls: blank(), actual: { runs: 4, w: null }, last: null }; })}>▶ Start</button>
        </div>
      </div>
    );
  }

  const set = (fn) => up((x) => fn(x.over));
  const won = o.me >= TARGET || o.them >= TARGET;

  if (won) {
    const r = o.me > o.them ? 'w' : 'l';
    return (
      <div className="stack">
        <div className="card score-card">
          <div className="verdict">{r === 'w' ? '🏆 You win Over Call!' : `${opp} wins Over Call!`}</div>
          <div className="hc-final"><span>You <b>{o.me}</b></span><span>{opp} <b>{o.them}</b></span></div>
        </div>
        <button className="btn primary wide" onClick={() => { record('over', r, o.me, o.them); up((x) => { x.over = null; }); }}>Save result & play again</button>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="hc-score">
        <div><small>You</small><b>{o.me}</b><small>overs won</small></div>
        <div><small>{opp}</small><b>{o.them}</b><small>first to {TARGET}</small></div>
      </div>

      {o.last && (
        <p className="hint">Over {o.n - 1}: {o.last.runs} run{o.last.runs === 1 ? '' : 's'}{o.last.w ? ' + wicket' : ''} · {o.last.winner === 'me' ? 'you won it' : o.last.winner === 'them' ? `${opp} won it` : 'nobody'}</p>
      )}

      {o.step === 'call' ? (
        <>
          <div className="card">
            <h3>Over {o.n}: your calls</h3>
            {['me', 'them'].map((w) => (
              <div key={w} className="oc-call">
                <Stepper label={`${w === 'me' ? 'You' : opp}: runs this over`} value={o.calls[w].runs} max={36}
                  onChange={(v) => set((x) => { x.calls[w].runs = v; })} />
                <button type="button" className={`chip ${o.calls[w].w ? 'on-chip' : ''}`} aria-pressed={o.calls[w].w}
                  onClick={() => set((x) => { x.calls[w].w = !x.calls[w].w; })}>🎯 {o.calls[w].w ? 'Calling a wicket!' : 'Call a wicket?'}</button>
              </div>
            ))}
          </div>
          <button className="btn primary wide" onClick={() => set((x) => { x.step = 'result'; x.actual = { runs: x.calls.me.runs, w: null }; })}>🔒 Lock in, bowl the over</button>
        </>
      ) : (
        <>
          <div className="card">
            <h3>Over {o.n}: what happened?</h3>
            <p className="sub">You: {o.calls.me.runs}{o.calls.me.w ? ' + 🎯' : ''} · {opp}: {o.calls.them.runs}{o.calls.them.w ? ' + 🎯' : ''}</p>
            <Stepper label="Runs in the over" value={o.actual.runs} max={36} onChange={(v) => set((x) => { x.actual.runs = v; })} />
            <div className="q"><div className="q-label">Wicket in the over?</div>
              <YesNo value={o.actual.w} onChange={(v) => set((x) => { x.actual.w = v; })} />
            </div>
          </div>
          <button className="btn primary wide" disabled={o.actual.w == null} onClick={() => set((x) => {
            const win = overWinner(x.calls.me, x.calls.them, x.actual.runs, x.actual.w);
            if (win) x[win] += 1;
            x.last = { runs: x.actual.runs, w: x.actual.w, winner: win };
            x.n += 1; x.step = 'call'; x.calls = blank();
          })}>Score the over</button>
        </>
      )}
      <button className="btn ghost wide" onClick={() => { if (confirm('Abandon this game?')) up((x) => { x.over = null; }); }}>Abandon game</button>
    </div>
  );
}
