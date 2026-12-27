import { useEffect, useMemo, useState } from 'react';
import { quizFor, newQuizCode, cleanQuizCode, nextQuizCode, QUIZ_LEN, QUIZ_SECONDS } from '../../games/logic.js';
import { buzz } from '../../game.js';

export default function QuizDuel({ g, opp, up, record }) {
  const quiz = g.quiz;
  const [join, setJoin] = useState('');
  const questions = useMemo(() => (quiz ? quizFor(quiz.code) : []), [quiz?.code]);

  const begin = (code) => up((x) => { x.quiz = { code: cleanQuizCode(code), idx: 0, picks: [], done: false, oppScore: null, shown: false }; });

  if (!quiz) {
    return (
      <div className="stack">
        <div className="card">
          <h3>Two phones, same questions</h3>
          <p className="sub">One of you starts a quiz and reads out the code. The other joins with it. You each answer on your own phone, then compare scores. Works with no signal.</p>
          <button className="btn primary wide" onClick={() => begin(newQuizCode())}>✨ Start a quiz</button>
          <div className="or">or join {opp}'s quiz</div>
          <div className="log-input-row">
            <input className="code-input" value={join} placeholder="CODE" aria-label="Quiz code" autoCapitalize="characters" autoComplete="off"
              onChange={(e) => setJoin(cleanQuizCode(e.target.value))} />
            <button className="btn primary" disabled={join.length < 4} onClick={() => begin(join)}>Join</button>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz.shown) {
    return (
      <div className="stack">
        <div className="card center">
          <p className="sub">Tell {opp} this code, or check theirs matches:</p>
          <div className="code-big">{quiz.code}</div>
          <p className="hint">{QUIZ_LEN} questions · {QUIZ_SECONDS} seconds each</p>
          <button className="btn primary wide" onClick={() => up((x) => { x.quiz.shown = true; x.quiz.qStart = Date.now(); })}>▶ Start</button>
          <button className="btn ghost wide" onClick={() => up((x) => { x.quiz = null; })}>Cancel</button>
        </div>
      </div>
    );
  }

  if (quiz.done) return <QuizEnd quiz={quiz} questions={questions} opp={opp} up={up} record={record} />;
  return <QuizQuestion quiz={quiz} q={questions[quiz.idx]} questions={questions} up={up} />;
}

function QuizQuestion({ quiz, q, questions, up }) {
  const answered = quiz.picks.length > quiz.idx;
  const pick = quiz.picks[quiz.idx];
  const [left, setLeft] = useState(QUIZ_SECONDS);

  useEffect(() => {
    if (answered) return;
    const start = quiz.qStart || Date.now();
    const tick = () => {
      const l = Math.max(0, QUIZ_SECONDS - (Date.now() - start) / 1000);
      setLeft(l);
      if (l <= 0) answer(null);
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line
  }, [quiz.idx, answered, quiz.qStart]);

  const answer = (opt) => {
    buzz(opt === q.a ? [30, 30, 30] : 60);
    up((x) => { if (x.quiz.picks.length === x.quiz.idx) x.quiz.picks.push(opt); });
  };
  const next = () => up((x) => {
    if (x.quiz.idx + 1 >= QUIZ_LEN) x.quiz.done = true;
    else { x.quiz.idx += 1; x.quiz.qStart = Date.now(); }
  });
  const score = quiz.picks.filter((p, i) => p != null && p === questions[i].a).length;

  return (
    <div className="stack">
      <div className="row-between quiz-top">
        <span className="pill-stat">Q <b>{quiz.idx + 1}</b>/{QUIZ_LEN}</span>
        <span className="pill-stat">Score <b>{score}</b></span>
        <span className="pill-stat">🔑 {quiz.code}</span>
      </div>
      <div className="timer" aria-hidden><div style={{ width: `${answered ? 0 : (left / QUIZ_SECONDS) * 100}%` }} className={left < 5 ? 'low' : ''} /></div>
      <div className="quiz-q">{q.q}</div>
      <div className="quiz-opts">
        {q.options.map((o) => {
          let cls = '';
          if (answered) cls = o === q.a ? 'right' : o === pick ? 'wrong' : 'dim';
          return <button key={o} className={`quiz-opt ${cls}`} disabled={answered} onClick={() => answer(o)}>{o}</button>;
        })}
      </div>
      {answered && (
        <>
          <div className={`quiz-verdict ${pick === q.a ? 'yes' : 'no'}`}>
            {pick === q.a ? '✅ Correct!' : pick == null ? `⏰ Time's up. It's ${q.a}.` : `❌ It's ${q.a}.`}
            {q.f && <small>{q.f}</small>}
          </div>
          <button className="btn primary wide" onClick={next}>{quiz.idx + 1 >= QUIZ_LEN ? 'See my score' : 'Next question →'}</button>
        </>
      )}
    </div>
  );
}

function QuizEnd({ quiz, questions, opp, up, record }) {
  const score = quiz.picks.filter((p, i) => p != null && p === questions[i].a).length;
  const settle = (them) => {
    const r = score > them ? 'w' : score < them ? 'l' : 'd';
    up((x) => { x.quiz.oppScore = them; });
    record('quiz', r, score, them);
  };
  return (
    <div className="stack">
      <div className="card score-card">
        <div className="big-score"><b>{score}</b><span>/10</span></div>
        <div className="verdict">Quiz {quiz.code}</div>
      </div>
      {quiz.oppScore == null ? (
        <div className="card">
          <h3>What did {opp} get?</h3>
          <div className="num-grid eleven">
            {Array.from({ length: 11 }, (_, i) => (
              <button key={i} className="num" onClick={() => settle(i)}>{i}</button>
            ))}
          </div>
        </div>
      ) : (
        <div className="card center">
          <div className="result-line">
            {score > quiz.oppScore ? '🏆 You win' : score < quiz.oppScore ? `${opp} wins` : '🤝 Draw'} · {score}–{quiz.oppScore}
          </div>
        </div>
      )}
      <button className="btn primary wide" onClick={() => up((x) => { x.quiz = { code: nextQuizCode(quiz.code), idx: 0, picks: [], done: false, oppScore: null, shown: false }; })}>
        ⏭ Next round (same for {opp} if they tap it too)
      </button>
      <button className="btn ghost wide" onClick={() => up((x) => { x.quiz = null; })}>New code</button>
    </div>
  );
}
