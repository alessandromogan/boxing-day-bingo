import { SESSIONS, WILDCARD_IDEAS } from '../data.js';
import { scorePrediction, buzz } from '../game.js';
import Stepper from './Stepper.jsx';
import YesNo from './YesNo.jsx';

export default function Predictions({ day, session, updateDay, notify }) {
  const p = day.predictions[session];
  const label = SESSIONS.find((s) => s.id === session).label;
  const up = (fn) => updateDay((d) => fn(d.predictions[session]));

  if (!p.locked) {
    return (
      <section className="stack">
        <div className="card">
          <h2>🔮 {label} session prediction</h2>
          <p className="sub">Lock it in before the first ball.</p>
          <Stepper label="Runs scored" value={p.pred.runs} steps={[1, 10]} max={400}
            onChange={(v) => up((x) => { x.pred.runs = v; })} />
          <Stepper label="Wickets" value={p.pred.wickets} max={10}
            onChange={(v) => up((x) => { x.pred.wickets = v; })} />
          <label className="field">
            <span>Next batter out</span>
            <input value={p.pred.nextOut} placeholder="e.g. Smith" autoComplete="off"
              onChange={(e) => up((x) => { x.pred.nextOut = e.target.value; })} />
          </label>
          <label className="field">
            <span>Wildcard: something that'll happen</span>
            <input value={p.pred.wildcard} placeholder="e.g. A six into Bay 13" autoComplete="off"
              onChange={(e) => up((x) => { x.pred.wildcard = e.target.value; })} />
          </label>
          <div className="chips">
            {WILDCARD_IDEAS.map((w) => (
              <button key={w} type="button" className="chip" onClick={() => up((x) => { x.pred.wildcard = w; })}>{w}</button>
            ))}
          </div>
        </div>
        <button className="btn primary wide" onClick={() => { buzz(30); up((x) => { x.locked = true; x.lockedAt = Date.now(); }); notify('🔒 Prediction locked in'); }}>
          🔒 Lock in prediction
        </button>
      </section>
    );
  }

  const score = scorePrediction(p);

  return (
    <section className="stack">
      <div className="card locked">
        <div className="row-between">
          <h2>🔒 Your {label.toLowerCase()} call</h2>
          {!p.scored && <button className="link" onClick={() => up((x) => { x.locked = false; })}>Edit</button>}
        </div>
        <dl className="pred-list">
          <div><dt>Runs</dt><dd>{p.pred.runs}</dd></div>
          <div><dt>Wickets</dt><dd>{p.pred.wickets}</dd></div>
          <div><dt>Next out</dt><dd>{p.pred.nextOut || '—'}</dd></div>
          <div><dt>Wildcard</dt><dd>{p.pred.wildcard || '—'}</dd></div>
        </dl>
      </div>

      {!p.scored ? (
        <>
          <div className="card">
            <h2>☕ At the break: what happened?</h2>
            <Stepper label="Actual runs" value={p.actual.runs} steps={[1, 10]} max={400}
              onChange={(v) => up((x) => { x.actual.runs = v; })} />
            <Stepper label="Actual wickets" value={p.actual.wickets} max={10}
              onChange={(v) => up((x) => { x.actual.wickets = v; })} />
            {p.pred.nextOut.trim() && (
              <div className="q">
                <div className="q-label">Was <b>{p.pred.nextOut}</b> the next out?</div>
                <YesNo value={p.actual.nextOutHit} onChange={(v) => up((x) => { x.actual.nextOutHit = v; })} />
              </div>
            )}
            {p.pred.wildcard.trim() && (
              <div className="q">
                <div className="q-label">Did “{p.pred.wildcard}” happen?</div>
                <YesNo value={p.actual.wildcardHit} onChange={(v) => up((x) => { x.actual.wildcardHit = v; })} />
              </div>
            )}
          </div>
          <button className="btn primary wide" onClick={() => {
            up((x) => { x.scored = true; });
            notify(`🔮 ${score.total}/100`, { party: score.total >= 70, big: score.total >= 90 });
          }}>
            Score my prediction
          </button>
        </>
      ) : (
        <>
          <div className="card score-card">
            <div className="big-score"><b>{score.total}</b><span>/100</span></div>
            <div className="verdict">{verdict(score.total)}</div>
            <ul className="breakdown">
              <li><span>Runs ({p.pred.runs} vs {p.actual.runs})</span><b>{score.runs}/40</b></li>
              <li><span>Wickets ({p.pred.wickets} vs {p.actual.wickets})</span><b>{score.wickets}/25</b></li>
              <li><span>Next out</span><b>{score.nextOut}/20</b></li>
              <li><span>Wildcard</span><b>{score.wildcard}/15</b></li>
            </ul>
          </div>
          <button className="btn ghost wide" onClick={() => up((x) => { x.scored = false; })}>✏️ Fix the actuals</button>
        </>
      )}
    </section>
  );
}

function verdict(t) {
  if (t >= 90) return 'Oracle of the Members’ Stand 🧙';
  if (t >= 70) return 'Sharp as a brand-new ball 🔴';
  if (t >= 50) return 'Solid. Like a forward defence 🧱';
  if (t >= 30) return 'Bit of a nick and a miss 🫣';
  return 'Golden duck of predictions 🦆';
}
