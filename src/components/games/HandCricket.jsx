import { buzz } from '../../game.js';

// Classic hand cricket on one phone. Batter and bowler each secretly pick 1–6.
// Same number: OUT. Different: the batter scores their number. One wicket each.
const fresh = (overs, first) => ({
  overs, first, inn: 1, bat: first,
  runs: { me: 0, them: 0 }, balls: { me: 0, them: 0 },
  step: 'bat', batPick: null, bowlPick: null, last: null, over: false
});

export default function HandCricket({ g, opp, up, record }) {
  const h = g.hand;
  const name = (who) => (who === 'me' ? 'You' : opp);
  const other = (who) => (who === 'me' ? 'them' : 'me');

  if (!h) {
    return (
      <div className="stack">
        <div className="card">
          <h3>One phone, pass it over</h3>
          <p className="sub">Batter and bowler each secretly pick a number from 1 to 6. Same number: you're OUT. Different: the batter scores their number. One wicket each, then swap and chase.</p>
          <div className="stepper-label">Overs each</div>
          <div className="seg">
            {[1, 2, 3].map((o) => (
              <button key={o} onClick={() => {
                const first = Math.random() < 0.5 ? 'me' : 'them';
                up((x) => { x.hand = fresh(o, first); });
              }}>{o} over{o > 1 ? 's' : ''}</button>
            ))}
          </div>
          <p className="hint left">Tap to toss and start. The toss picks who bats first.</p>
        </div>
      </div>
    );
  }

  const batter = h.bat, bowler = other(h.bat);
  const target = h.inn === 2 ? h.runs[h.first] + 1 : null;
  const maxBalls = h.overs * 6;
  const ballNo = (b) => `${Math.floor(b / 6)}.${b % 6}`;

  const endInnings = (x) => {
    if (x.inn === 1) { x.inn = 2; x.bat = other(x.bat); x.step = 'innings'; return; }
    x.over = true; x.step = 'done';
  };

  const pickBat = (n) => { buzz(15); up((x) => { x.hand.batPick = n; x.hand.step = 'pass'; }); };
  const pickBowl = (n) => {
    up((x) => {
      const s = x.hand, b = s.bat;
      s.bowlPick = n;
      s.balls[b] += 1;
      const out = s.batPick === n;
      if (!out) s.runs[b] += s.batPick;
      s.last = { out, bat: s.batPick, bowl: n };
      s.step = 'reveal';
      const chased = s.inn === 2 && s.runs[b] > s.runs[s.first];
      if (out || chased || s.balls[b] >= s.overs * 6) s.ended = true;
    });
    buzz(h.batPick === n ? [80, 50, 80] : 20);
  };
  const nextBall = () => up((x) => {
    const s = x.hand;
    if (s.ended) { s.ended = false; endInnings(s); } else s.step = 'bat';
    s.batPick = null; s.bowlPick = null;
  });

  if (h.step === 'done') {
    const me = h.runs.me, them = h.runs.them;
    const r = me > them ? 'w' : me < them ? 'l' : 'd';
    return (
      <div className="stack">
        <div className="card score-card">
          <div className="verdict">{r === 'w' ? '🏆 You win!' : r === 'l' ? `${opp} wins!` : '🤝 Tie!'}</div>
          <div className="hc-final"><span>You <b>{me}</b></span><span>{opp} <b>{them}</b></span></div>
        </div>
        <button className="btn primary wide" onClick={() => { record('hand', r, me, them); up((x) => { x.hand = null; }); }}>Save result & play again</button>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="hc-score">
        {['me', 'them'].map((w) => (
          <div key={w} className={w === batter ? 'on' : ''}>
            <small>{name(w)} {w === batter ? '🏏' : '🔴'}</small>
            <b>{h.runs[w]}</b>
            <small>{ballNo(h.balls[w])} / {h.overs} ov</small>
          </div>
        ))}
      </div>
      {target && <p className="hint">{name(batter)} need{batter === 'me' ? '' : 's'} <b>{Math.max(0, target - h.runs[batter])}</b> from {maxBalls - h.balls[batter]} balls</p>}

      {h.step === 'innings' && (
        <div className="card center">
          <div className="result-line">Innings over · target {target}</div>
          <p className="sub">{name(batter)} bat{batter === 'me' ? '' : 's'} now.</p>
          <button className="btn primary wide" onClick={() => up((x) => { x.hand.step = 'bat'; })}>Start the chase</button>
        </div>
      )}

      {h.step === 'bat' && (
        <Picker title={`🙈 ${name(batter)}: pick your shot`} sub={`${name(bowler)}, look away!`} onPick={pickBat} />
      )}

      {h.step === 'pass' && (
        <div className="card center pass">
          <div className="pass-icon">📱➡️</div>
          <div className="result-line">Pass the phone to {name(bowler)}</div>
          <button className="btn primary wide" onClick={() => up((x) => { x.hand.step = 'bowl'; })}>I'm {name(bowler)}, ready</button>
        </div>
      )}

      {h.step === 'bowl' && (
        <Picker title={`🔴 ${name(bowler)}: bowl!`} sub="Match their number to get them out" onPick={pickBowl} />
      )}

      {h.step === 'reveal' && h.last && (
        <div className={`card center reveal ${h.last.out ? 'out' : ''}`}>
          <div className="reveal-nums"><span>🏏 {h.last.bat}</span><span>🔴 {h.last.bowl}</span></div>
          <div className="reveal-big">{h.last.out ? 'OUT!' : `+${h.last.bat}`}</div>
          <button className="btn primary wide" onClick={nextBall}>{h.ended ? 'Continue' : 'Next ball'}</button>
        </div>
      )}

      <button className="btn ghost wide" onClick={() => { if (confirm('Abandon this game?')) up((x) => { x.hand = null; }); }}>Abandon game</button>
    </div>
  );
}

function Picker({ title, sub, onPick }) {
  return (
    <div className="card center">
      <div className="result-line">{title}</div>
      <p className="sub">{sub}</p>
      <div className="num-grid six">
        {[1, 2, 3, 4, 5, 6].map((n) => <button key={n} className="num big" onClick={() => onPick(n)}>{n}</button>)}
      </div>
    </div>
  );
}
