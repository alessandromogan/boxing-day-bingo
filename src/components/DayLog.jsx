import { useState } from 'react';
import { LOG_TAGS, LOG_QUICK } from '../data.js';
import { timeStamp, buzz } from '../game.js';

export default function DayLog({ day, session, updateDay }) {
  const [text, setText] = useState('');
  const [tag, setTag] = useState(null);

  const add = (e) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t && !tag) return;
    buzz(20);
    updateDay((d) => { d.log.push({ id: Date.now() + Math.random(), t: Date.now(), text: t, tag, star: false, s: session }); });
    setText('');
    setTag(null);
  };

  const entries = [...day.log].reverse();

  return (
    <section className="stack">
      <form className="card log-form" onSubmit={add}>
        <div className="log-input-row">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="What just happened?"
            aria-label="Log entry" enterKeyHint="done" autoComplete="off" />
          <button className="btn primary" type="submit" disabled={!text.trim() && !tag}>Add</button>
        </div>
        <div className="tags" role="group" aria-label="Emoji tag">
          {LOG_TAGS.map((e) => (
            <button key={e} type="button" className={`tag ${tag === e ? 'on' : ''}`} aria-pressed={tag === e}
              onClick={() => setTag(tag === e ? null : e)}>{e}</button>
          ))}
        </div>
        <div className="chips">
          {LOG_QUICK.map((q) => (
            <button key={q} type="button" className="chip" onClick={() => setText((t) => (t ? `${t} ${q}` : q))}>{q}</button>
          ))}
        </div>
      </form>

      {entries.length === 0 ? (
        <p className="empty">Nothing logged yet. Every wicket, every six, every seagull.</p>
      ) : (
        <ul className="log">
          {entries.map((en) => (
            <li key={en.id} className={en.star ? 'star' : ''}>
              <time>{timeStamp(en.t)}</time>
              <span className="log-text">{en.text}{en.tag && <> {en.tag}</>}</span>
              <button className={`icon-btn sm ${en.star ? 'gold' : ''}`} aria-label={en.star ? 'Unstar' : 'Star as highlight'} aria-pressed={en.star}
                onClick={() => updateDay((d) => { const x = d.log.find((l) => l.id === en.id); x.star = !x.star; })}>
                {en.star ? '★' : '☆'}
              </button>
              <button className="icon-btn sm" aria-label="Delete entry"
                onClick={() => { if (confirm('Delete this entry?')) updateDay((d) => { d.log = d.log.filter((l) => l.id !== en.id); }); }}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      {entries.length > 0 && <p className="hint">★ Star the big moments to feature them on your Stumps card.</p>}
    </section>
  );
}
