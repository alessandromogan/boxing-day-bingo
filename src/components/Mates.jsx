import { useState } from 'react';
import Sheet from './Sheet.jsx';
import { newGroupCode, normaliseCode } from '../game.js';

export default function Mates({ group, onJoin, onLeave, onClose, notify }) {
  const [name, setName] = useState(group?.name || '');
  const [code, setCode] = useState('');

  const share = async () => {
    const text = `Play Boxing Day Bingo with me! Open ${location.href.split('#')[0]} then Bingo → 👥 Play with mates and enter code ${group.code}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); notify('📋 Copied'); }
    } catch { /* cancelled */ }
  };

  if (group) {
    return (
      <Sheet title="👥 Play with mates" onClose={onClose}>
        <p className="sub">You're playing as <b>{group.name}</b>. Share this code so mates get the same squares:</p>
        <div className="code-big" aria-label={`Game code ${group.code.split('').join(' ')}`}>{group.code}</div>
        <button className="btn primary wide" onClick={share}>📤 Send code to mates</button>
        <div className="how">
          <b>How it works</b>
          <ul>
            <li>Everyone on this code gets the <b>same squares</b> each session, but in <b>their own layout</b>, so lines land differently.</li>
            <li>Your card shows a <b>check code</b> next to the game code. If yours matches your mates', you've got the same squares. If it doesn't, someone needs to update: open the app with signal, then close and reopen it.</li>
            <li>At stumps, everyone shares their Stumps card. Highest <b>Day score</b> wins.</li>
            <li>Works offline: nothing is sent anywhere. The code does the matching.</li>
          </ul>
        </div>
        <button className="btn danger wide" onClick={() => { if (confirm('Leave this mates game? Cards with nothing ticked go back to solo cards. Cards you\'ve ticked keep their squares and ticks.')) onLeave(); }}>
          Leave game
        </button>
      </Sheet>
    );
  }

  const ready = name.trim().length > 0;
  return (
    <Sheet title="👥 Play with mates" onClose={onClose}>
      <p className="sub">Same squares for everyone, a different layout each. Compare Day scores at stumps.</p>
      <label className="field">
        <span>Your name</span>
        <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sam" autoComplete="off" />
      </label>
      <button className="btn primary wide" disabled={!ready} onClick={() => onJoin({ code: newGroupCode(), name: name.trim() })}>
        ✨ Start a new game
      </button>
      <div className="or">or join a mate's game</div>
      <div className="log-input-row">
        <input value={code} onChange={(e) => setCode(normaliseCode(e.target.value))} placeholder="CODE" aria-label="Game code"
          autoCapitalize="characters" autoComplete="off" className="code-input" />
        <button className="btn primary" disabled={!ready || code.length < 4} onClick={() => onJoin({ code, name: name.trim() })}>Join</button>
      </div>
      {!ready && <p className="hint left">Add your name first.</p>}
    </Sheet>
  );
}
