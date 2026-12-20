import { useEffect } from 'react';
import { SESSIONS, FREE, soft } from '../data.js';
import { newCard, completedLines, buzz } from '../game.js';

export default function Bingo({ day, session, updateDay, notify }) {
  const card = day.bingo[session];

  const makeCard = () => {
    const others = SESSIONS.filter((s) => s.id !== session).flatMap((s) => day.bingo[s.id]?.cells || []);
    updateDay((d) => { d.bingo[session] = newCard(others); });
  };

  useEffect(() => { if (!card) makeCard(); /* eslint-disable-next-line */ }, [card, session]);
  if (!card) return null;

  const lines = completedLines(card.marked);
  const inLine = new Set(lines.flat());
  const full = card.marked.every(Boolean);
  const count = card.marked.filter(Boolean).length - 1;

  const toggle = (i) => {
    if (i === 12) return;
    const marked = [...card.marked];
    marked[i] = !marked[i];
    const n = completedLines(marked).length;
    const isFull = marked.every(Boolean);
    let celebrate = null;
    if (isFull && !card.fullCelebrated) celebrate = 'full';
    else if (n > card.linesCelebrated) celebrate = 'line';
    buzz(marked[i] ? 20 : 8);
    updateDay((d) => {
      const c = d.bingo[session];
      c.marked = marked;
      if (celebrate === 'full') c.fullCelebrated = true;
      c.linesCelebrated = Math.max(c.linesCelebrated, n);
    });
    if (celebrate === 'full') notify('🏆 FULL HOUSE! 🏆', { party: true, big: true });
    else if (celebrate === 'line') notify(n === 1 ? '🎉 BINGO! First line!' : `🎉 BINGO! ${n} lines!`, { party: true });
  };

  const reroll = () => {
    if (count > 0 && !confirm('Deal a new card for this session? Your marks will be lost.')) return;
    makeCard();
  };

  return (
    <section>
      <div className="bingo-head">
        <div className="pill-stat"><b>{count}</b>/24 marked</div>
        <div className={`pill-stat ${lines.length ? 'gold' : ''}`}><b>{lines.length}</b> {lines.length === 1 ? 'line' : 'lines'}</div>
        {full && <div className="pill-stat gold"><b>🏆</b> Full house</div>}
      </div>

      <div className="grid" role="grid" aria-label="Bingo card">
        {card.cells.map((text, i) => {
          const free = text === FREE;
          const on = card.marked[i];
          return (
            <button
              key={i}
              role="gridcell"
              aria-pressed={on}
              className={`cell ${on ? 'on' : ''} ${inLine.has(i) ? 'line' : ''} ${free ? 'free' : ''}`}
              onClick={() => toggle(i)}
            >
              <span>{soft(text)}</span>
            </button>
          );
        })}
      </div>

      <p className="hint">Tap a square when it happens. Tap again to undo.</p>
      <button className="btn ghost wide" onClick={reroll}>🔀 Deal a new card</button>
    </section>
  );
}
