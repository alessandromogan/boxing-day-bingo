import { useState } from 'react';
import Quickfire from './Quickfire.jsx';
import QuizDuel from './games/QuizDuel.jsx';
import HandCricket from './games/HandCricket.jsx';
import OverCall from './games/OverCall.jsx';
import ReflexCatch from './games/ReflexCatch.jsx';
import { useGames } from './games/useGames.js';
import { GAME_NAMES } from '../games/logic.js';
import { timeStamp } from '../game.js';

const LIST = [
  { id: 'quick', icon: '⚡', name: 'Next Ball', how: 'Solo', blurb: 'Call every ball. Build a streak.' },
  { id: 'quiz', icon: '🧠', name: 'Quiz Duel', how: '2 phones', blurb: '10 cricket questions, same on both phones.' },
  { id: 'hand', icon: '✊', name: 'Hand Cricket', how: '1 phone', blurb: 'Pick 1–6 in secret. Match it and you’re out.' },
  { id: 'over', icon: '🔮', name: 'Over Call', how: '1 phone', blurb: 'Guess the runs in the next over.' },
  { id: 'reflex', icon: '🧤', name: 'Reflex Catch', how: '1 phone', blurb: 'Catch the ball faster than them.' }
];
const SUGGEST = ['Dad', 'Mum', 'Mate'];

export default function Games(props) {
  const { app, set, notify } = props;
  const [open, setOpen] = useState(null);
  const { g, opp, up, record } = useGames(app, set, notify);
  const [name, setName] = useState('');
  const t = g.tally;
  const inProgress = (id) => (id === 'quiz' ? g.quiz && !g.quiz.done : id !== 'quick' && !!g[id]);

  if (open) {
    const item = LIST.find((l) => l.id === open);
    const gp = { g, opp, up, record };
    return (
      <section className="stack">
        <div className="row-between">
          <button className="btn ghost back" onClick={() => setOpen(null)}>← Games</button>
          <h2 className="game-title">{item.icon} {item.name}</h2>
        </div>
        {open === 'quick' && <Quickfire {...props} />}
        {open === 'quiz' && <QuizDuel {...gp} />}
        {open === 'hand' && <HandCricket {...gp} />}
        {open === 'over' && <OverCall {...gp} />}
        {open === 'reflex' && <ReflexCatch {...gp} />}
      </section>
    );
  }

  return (
    <section className="stack">
      {!g.opponent.trim() ? (
        <form className="card" onSubmit={(e) => { e.preventDefault(); if (name.trim()) up((x) => { x.opponent = name.trim(); }); }}>
          <h3>Who are you playing?</h3>
          <div className="log-input-row">
            <input value={name} maxLength={16} onChange={(e) => setName(e.target.value)} placeholder="Their name" aria-label="Opponent name" autoComplete="off" />
            <button className="btn primary" type="submit" disabled={!name.trim()}>Save</button>
          </div>
          <div className="chips" style={{ marginTop: 10 }}>
            {SUGGEST.map((s) => <button key={s} type="button" className="chip" onClick={() => up((x) => { x.opponent = s; })}>{s}</button>)}
          </div>
        </form>
      ) : (
        <div className="h2h">
          <div className="h2h-row">
            <div><small>You</small><b>{t.w}</b></div>
            <span className="h2h-vs">vs</span>
            <div><small>{opp}</small><b>{t.l}</b></div>
          </div>
          <div className="h2h-foot">
            {t.d > 0 && <span>{t.d} draw{t.d === 1 ? '' : 's'} · </span>}
            <button className="link light" onClick={() => { const n = prompt('Who are you playing?', g.opponent); if (n != null && n.trim()) up((x) => { x.opponent = n.trim().slice(0, 16); }); }}>Change name</button>
            {(t.w + t.l + t.d) > 0 && <> · <button className="link light" onClick={() => { if (confirm(`Reset the scoreboard against ${opp}?`)) up((x) => { x.tally = { w: 0, l: 0, d: 0 }; x.results = []; }); }}>Reset</button></>}
          </div>
        </div>
      )}

      <div className="game-list">
        {LIST.map((l) => (
          <button key={l.id} className="game-card" onClick={() => setOpen(l.id)}>
            <span className="gc-icon" aria-hidden>{l.icon}</span>
            <span className="gc-text"><b>{l.name}</b><small>{l.blurb}</small></span>
            <span className="gc-tag">{inProgress(l.id) ? 'In play' : l.how}</span>
          </button>
        ))}
      </div>

      {g.results.length > 0 && (
        <div className="card">
          <h3>Recent results</h3>
          <ul className="log compact">
            {[...g.results].reverse().slice(0, 6).map((r, i) => (
              <li key={i}>
                <time>{timeStamp(r.t)}</time>
                <span className="log-text">{GAME_NAMES[r.game]}: {r.r === 'w' ? 'you won' : r.r === 'l' ? `${opp} won` : 'draw'}{r.me != null && r.them != null && r.game !== 'reflex' ? ` ${r.me}–${r.them}` : ''}</span>
                <span aria-hidden>{r.r === 'w' ? '🏆' : r.r === 'l' ? '😤' : '🤝'}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
