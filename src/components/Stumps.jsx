import { useMemo, useState } from 'react';
import { summarise, shareImage, drawSummary } from '../summary.js';
import { timeStamp, SCORING } from '../game.js';

export default function Stumps({ day, dayNum, notify, resetDay, app }) {
  const group = app.group;
  const sum = useMemo(() => summarise(day), [day]);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);

  const share = async () => {
    setBusy(true);
    try {
      const r = await shareImage(dayNum, sum, group);
      if (r === 'downloaded') notify('📸 Image saved');
    } catch {
      notify('Could not create image');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="stack">
      <div className="stumps-hero">
        <div className="sh-day">Day {dayNum}</div>
        <div className="sh-title">Stumps 🏏</div>
        <div className="sh-score"><b>{sum.score.total}</b> pts{group ? ` · ${group.name} in ${group.code}` : ''}</div>
        <div className="sh-break">
          Bingo {sum.score.bingo} · Predictions {sum.score.predictions} · Next Ball {sum.score.quick}
        </div>
      </div>

      <div className="tiles">
        <div className="tile"><span>Bingo lines</span><b>{sum.totalLines}</b><small>{sum.fullHouses} full house{sum.fullHouses === 1 ? '' : 's'} · {sum.totalMarked} squares</small></div>
        <div className="tile"><span>Predictions</span><b>{sum.predAvg == null ? '—' : sum.predAvg}</b><small>{sum.predAvg == null ? 'not scored yet' : 'avg out of 100'}</small></div>
        <div className="tile"><span>Next Ball</span><b>{sum.qf.n ? `${sum.qf.acc}%` : '—'}</b><small>{sum.qf.correct}/{sum.qf.n} · best streak {sum.qf.best}</small></div>
        <div className="tile"><span>Log</span><b>{sum.logCount}</b><small>moments noted</small></div>
      </div>

      <p className="hint left">
        Day score: {SCORING.line} per bingo line, +{SCORING.fullHouse} per full house, your prediction scores added up, and {SCORING.correctCall} per correct Next Ball call.
      </p>

      <div className="card">
        <h3>By session</h3>
        <table className="sess-table">
          <thead><tr><th></th><th>Bingo</th><th>Predict</th></tr></thead>
          <tbody>
            {sum.bingo.map((b, i) => (
              <tr key={b.id}>
                <th>{b.emoji} {b.label}</th>
                <td>{b.card ? (b.full ? '🏆 Full' : `${b.lines} ln · ${b.marked}/24`) : '—'}</td>
                <td>{sum.preds[i].scored ? `${sum.preds[i].score}/100` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Highlights</h3>
        {sum.highlights.length ? (
          <ul className="log compact">
            {sum.highlights.map((h) => (
              <li key={h.id}><time>{timeStamp(h.t)}</time><span className="log-text">{h.text} {h.tag}</span></li>
            ))}
          </ul>
        ) : <p className="empty">Log some moments (and ★ star the best) to see them here.</p>}
      </div>

      <button className="btn primary wide" onClick={share} disabled={busy}>{busy ? 'Making image…' : '📤 Share stumps card'}</button>
      <button className="btn ghost wide" onClick={() => setPreview(preview ? null : drawSummary(dayNum, sum, group).toDataURL('image/png'))}>
        {preview ? 'Hide preview' : '👀 Preview image'}
      </button>
      {preview && <img className="preview" src={preview} alt={`Stumps summary card for Day ${dayNum}`} />}

      <button className="btn danger wide" onClick={() => { if (confirm(`Clear everything for Day ${dayNum}? This can't be undone.`)) resetDay(); }}>
        🗑 Reset Day {dayNum}
      </button>
    </section>
  );
}
