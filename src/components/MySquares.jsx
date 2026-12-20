import { useState } from 'react';
import Sheet from './Sheet.jsx';
import { MAX_CUSTOM_PER_CARD } from '../game.js';

export default function MySquares({ custom, group, onChange, onDeal, onClose }) {
  const [text, setText] = useState('');
  const add = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || custom.some((c) => c.toLowerCase() === t.toLowerCase())) return;
    onChange([...custom, t]);
    setText('');
  };
  return (
    <Sheet title="✏️ My squares" onClose={onClose}>
      <p className="sub">
        Inside jokes, your mates, anything. Up to {MAX_CUSTOM_PER_CARD} of yours go on every new card, mixed in with the usual moments.
      </p>
      {group && <p className="note">You're in a mates game ({group.code}), so cards use the shared squares only and yours are skipped. Leave the game to use them.</p>}
      <form className="log-input-row" onSubmit={add}>
        <input value={text} maxLength={40} onChange={(e) => setText(e.target.value)} placeholder="e.g. Dad yells at the umpire"
          aria-label="New square" enterKeyHint="done" autoComplete="off" />
        <button className="btn primary" type="submit" disabled={!text.trim()}>Add</button>
      </form>
      {custom.length > 0 ? (
        <ul className="log compact my-squares">
          {custom.map((c) => (
            <li key={c}>
              <span className="log-text">{c}</span>
              <button className="icon-btn sm" aria-label={`Remove ${c}`} onClick={() => onChange(custom.filter((x) => x !== c))}>✕</button>
            </li>
          ))}
        </ul>
      ) : <p className="empty">No squares of your own yet.</p>}
      {custom.length > 0 && !group && (
        <button className="btn primary wide" onClick={onDeal}>🔀 Deal a new card with my squares</button>
      )}
    </Sheet>
  );
}
