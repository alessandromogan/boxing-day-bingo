import { OUTCOMES } from '../data.js';
import { quickfireStats, buzz } from '../game.js';

const byId = Object.fromEntries(OUTCOMES.map((o) => [o.id, o]));

export default function Quickfire({ day, session, updateDay, notify }) {
  const qf = day.quickfire;
  const stats = quickfireStats(qf);
  const guess = qf.guess;
  const recent = qf.history.slice(-12);

  const pick = (id) => {
    if (!guess) {
      buzz(15);
      updateDay((d) => { d.quickfire.guess = id; });
      return;
    }
    const hit = guess === id;
    buzz(hit ? [40, 30, 40] : 60);
    const streak = hit ? qf.streak + 1 : 0;
    updateDay((d) => {
      const q = d.quickfire;
      q.history.push({ g: guess, r: id, t: Date.now(), s: session });
      q.streak = streak;
      q.best = Math.max(q.best, streak);
      q.guess = null;
    });
    if (hit && id === 'wicket') notify('🎯 CALLED THE WICKET!', { party: true });
    else if (hit && streak > 0 && streak % 5 === 0) notify(`🔥 ${streak} in a row!`, { party: true });
    else if (hit) notify('✅ Called it!');
  };

  const undo = () => {
    if (!qf.history.length) return;
    updateDay((d) => {
      const q = d.quickfire;
      q.history.pop();
      // Recompute streak from history; keep best as the max seen across the remaining history.
      let s = 0, best = 0;
      for (const h of q.history) { s = h.g === h.r ? s + 1 : 0; best = Math.max(best, s); }
      q.streak = s;
      q.best = best;
      q.guess = null;
    });
  };

  return (
    <section className="stack">
      <div className="qf-stats">
        <div><b>{stats.streak}</b><span>Streak {stats.streak >= 3 ? '🔥' : ''}</span></div>
        <div><b>{stats.best}</b><span>Best</span></div>
        <div><b>{stats.acc}%</b><span>Accuracy</span></div>
        <div><b>{stats.n}</b><span>Balls</span></div>
      </div>

      <div className={`qf-prompt ${guess ? 'result' : ''}`} aria-live="polite">
        {guess ? (
          <>You said <b>{byId[guess].label.toUpperCase()}</b>. What happened?</>
        ) : (
          <>Call the <b>next ball</b></>
        )}
      </div>

      <div className={`qf-grid ${guess ? 'result' : ''}`}>
        {OUTCOMES.map((o) => (
          <button key={o.id} className={`qf-btn ${o.id} ${guess === o.id ? 'picked' : ''}`} onClick={() => pick(o.id)}>
            <span className="qf-emoji" aria-hidden>{o.emoji}</span>
            <span>{o.label}</span>
          </button>
        ))}
      </div>

      <div className="row-between">
        {guess
          ? <button className="btn ghost" onClick={() => updateDay((d) => { d.quickfire.guess = null; })}>✖ Cancel call</button>
          : <button className="btn ghost" disabled={!qf.history.length} onClick={undo}>↩ Undo last ball</button>}
      </div>

      {recent.length > 0 && (
        <div className="card">
          <h3>Last {recent.length} balls</h3>
          <div className="balls">
            {recent.map((h, i) => (
              <div key={i} className={`ball ${h.g === h.r ? 'hit' : 'miss'}`} title={`Called ${byId[h.g].label}, was ${byId[h.r].label}`}>
                {byId[h.r].short}
              </div>
            ))}
          </div>
          <p className="hint left">Green = you called it. Shows what actually happened.</p>
        </div>
      )}
    </section>
  );
}
