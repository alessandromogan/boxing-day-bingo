import { useEffect, useState } from 'react';
import { SESSIONS, FREE, DAYS, soft } from '../data.js';
import { newCard, completedLines, buzz, groupSquares, sameSquares, cardCheck } from '../game.js';
import MySquares from './MySquares.jsx';
import Mates from './Mates.jsx';

const markedCount = (c) => (c ? c.marked.filter(Boolean).length - 1 : 0);

export default function Bingo({ day, dayNum, session, updateDay, notify, app, set }) {
  const card = day.bingo[session];
  const [sheet, setSheet] = useState(null);
  const group = app.group;

  const dealFor = (d, dNum, sess, g = group) => {
    const others = SESSIONS.filter((s) => s.id !== sess).flatMap((s) => d.bingo[s.id]?.cells || []);
    return newCard({ exclude: others, custom: app.custom, group: g, day: dNum, session: sess });
  };
  const makeCard = () => updateDay((d) => { d.bingo[session] = dealFor(d, dayNum, session); });

  useEffect(() => { if (!card) makeCard(); /* eslint-disable-next-line */ }, [card, session]);
  if (!card) return null;

  const lines = completedLines(card.marked);
  const inLine = new Set(lines.flat());
  const full = card.marked.every(Boolean);
  const count = markedCount(card);
  const offGroup = group && (card.group !== group.code || !sameSquares(card.cells, groupSquares(group.code, dayNum, session)));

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
    const msg = group ? 'Clear all marks on this card?' : 'Deal a new card for this session? Your marks will be lost.';
    if (count > 0 && !confirm(msg)) return;
    makeCard();
  };

  const join = (g) => {
    // Swap every untouched card (any day) for the mates card; leave cards with marks alone.
    set((n) => {
      n.group = g;
      for (const dn of DAYS) {
        const d = n.days[dn];
        for (const s of SESSIONS) {
          if (!d.bingo[s.id] || markedCount(d.bingo[s.id]) === 0) d.bingo[s.id] = dealFor(d, dn, s.id, g);
        }
      }
    });
    notify(`👥 Playing game ${g.code}`);
  };

  const leave = () => {
    // Untouched mates cards become fresh solo cards; ticked ones keep their squares and ticks.
    set((n) => {
      n.group = null;
      for (const dn of DAYS) {
        const d = n.days[dn];
        for (const s of SESSIONS) {
          const c = d.bingo[s.id];
          if (c?.group && markedCount(c) === 0) d.bingo[s.id] = dealFor(d, dn, s.id, null);
        }
      }
    });
  };

  return (
    <section>
      {offGroup && (
        <div className="banner">
          <span>This card doesn't match your mates' card for {group.code}. It has ticks, so it wasn't swapped automatically.</span>
          <button className="btn primary" onClick={() => { if (confirm('Switch to the mates card? Marks on this card will be lost.')) makeCard(); }}>Switch</button>
        </div>
      )}

      <div className="bingo-head">
        <div className="pill-stat"><b>{count}</b>/24 marked</div>
        <div className={`pill-stat ${lines.length ? 'gold' : ''}`}><b>{lines.length}</b> {lines.length === 1 ? 'line' : 'lines'}</div>
        {full && <div className="pill-stat gold"><b>🏆</b> Full house</div>}
        {group && card.group === group.code && <div className="pill-stat" title="Mates with the same check code have the same squares">👥 {card.group} · check <b>{cardCheck(card.cells)}</b></div>}
      </div>

      <div className="grid" role="grid" aria-label="Bingo card">
        {card.cells.map((text, i) => {
          const free = text === FREE;
          const on = card.marked[i];
          return (
            <button key={i} role="gridcell" aria-pressed={on}
              className={`cell ${on ? 'on' : ''} ${inLine.has(i) ? 'line' : ''} ${free ? 'free' : ''}`}
              onClick={() => toggle(i)}>
              <span>{soft(text)}</span>
            </button>
          );
        })}
      </div>

      <p className="hint">Tap a square when it happens. Tap again to undo.</p>
      <div className="two-btns">
        <button className="btn ghost" onClick={() => setSheet('mine')}>✏️ My squares{app.custom.length ? ` (${app.custom.length})` : ''}</button>
        <button className={`btn ${group ? 'primary' : 'ghost'}`} onClick={() => setSheet('mates')}>👥 {group ? group.code : 'Play with mates'}</button>
      </div>
      <button className="btn ghost wide" onClick={reroll}>{group ? '↺ Clear marks' : '🔀 Deal a new card'}</button>

      {sheet === 'mine' && (
        <MySquares custom={app.custom} group={group} onClose={() => setSheet(null)}
          onChange={(list) => set((n) => { n.custom = list; })}
          onDeal={() => {
            if (count > 0 && !confirm('Deal a new card for this session? Your marks will be lost.')) return;
            makeCard(); setSheet(null); notify('🔀 New card dealt');
          }} />
      )}
      {sheet === 'mates' && (
        <Mates group={group} notify={notify} onClose={() => setSheet(null)}
          onJoin={(g) => { join(g); }}
          onLeave={() => { leave(); setSheet(null); notify('Left the game · back to solo cards'); }} />
      )}
    </section>
  );
}
