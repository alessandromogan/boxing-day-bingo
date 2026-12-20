import { SESSIONS } from './data.js';
import { bingoStats, scorePrediction, quickfireStats, completedLines, timeStamp, dayScore } from './game.js';

export function summarise(day) {
  const bingo = SESSIONS.map((s) => ({ ...s, card: day.bingo[s.id], ...bingoStats(day.bingo[s.id]) }));
  const preds = SESSIONS.map((s) => {
    const p = day.predictions[s.id];
    return { ...s, scored: p.scored, score: p.scored ? scorePrediction(p).total : null };
  });
  const scored = preds.filter((p) => p.scored);
  const predAvg = scored.length ? Math.round(scored.reduce((a, p) => a + p.score, 0) / scored.length) : null;
  const qf = quickfireStats(day.quickfire);
  const starred = day.log.filter((l) => l.star);
  const highlights = (starred.length ? starred : day.log.filter((l) => l.tag).length ? day.log.filter((l) => l.tag) : day.log).slice(-5);
  const out = {
    bingo,
    totalLines: bingo.reduce((a, b) => a + b.lines, 0),
    fullHouses: bingo.filter((b) => b.full).length,
    totalMarked: bingo.reduce((a, b) => a + b.marked, 0),
    preds,
    predAvg,
    qf,
    highlights,
    logCount: day.log.length
  };
  out.score = dayScore(out);
  return out;
}

// ---------- Shareable image (drawn on canvas, works offline) ----------
const W = 1080, H = 1350;
const GREEN = '#00573F', DEEP = '#003B2B', GOLD = '#FFC72C', WHITE = '#FFFFFF';
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawSummary(dayNum, sum, group = null) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // Background: green with mowing stripes
  ctx.fillStyle = GREEN; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < W; i += 120) { ctx.fillStyle = 'rgba(255,255,255,0.035)'; ctx.fillRect(i, 0, 60, H); }
  ctx.strokeStyle = GOLD; ctx.lineWidth = 14; ctx.strokeRect(7, 7, W - 14, H - 14);

  // Header
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = GOLD;
  ctx.font = `900 92px ${FONT}`;
  ctx.fillText('BOXING DAY', 70, 150);
  ctx.fillStyle = WHITE;
  ctx.fillText('BINGO', 70, 245);
  ctx.font = `800 44px ${FONT}`;
  ctx.fillStyle = WHITE;
  ctx.textAlign = 'right';
  ctx.fillText(`DAY ${dayNum}`, W - 70, 140);
  ctx.font = `600 32px ${FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('STUMPS 🏏', W - 70, 190);
  ctx.fillStyle = GOLD;
  ctx.font = `900 54px ${FONT}`;
  ctx.fillText(`${sum.score.total} PTS`, W - 70, 255);
  ctx.textAlign = 'left';

  // Bingo mini-cards
  let y = 300;
  const cw = 290, gap = 35, x0 = 70;
  sum.bingo.forEach((b, k) => {
    const x = x0 + k * (cw + gap);
    ctx.fillStyle = DEEP; rr(ctx, x, y, cw, 360, 26); ctx.fill();
    ctx.fillStyle = WHITE; ctx.font = `800 30px ${FONT}`;
    ctx.fillText(b.label.toUpperCase(), x + 24, y + 50);
    const cell = 44, g = 6, gx = x + (cw - (cell * 5 + g * 4)) / 2, gy = y + 75;
    const lineCells = b.card ? new Set(completedLines(b.card.marked).flat()) : new Set();
    for (let i = 0; i < 25; i++) {
      const on = b.card?.marked[i];
      ctx.fillStyle = lineCells.has(i) ? GOLD : on ? 'rgba(255,199,44,0.55)' : 'rgba(255,255,255,0.12)';
      rr(ctx, gx + (i % 5) * (cell + g), gy + Math.floor(i / 5) * (cell + g), cell, cell, 8); ctx.fill();
    }
    ctx.fillStyle = b.full ? GOLD : WHITE;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText(b.full ? '🏆 FULL HOUSE' : `${b.lines} line${b.lines === 1 ? '' : 's'} · ${b.marked}/24`, x + 24, y + 335);
  });

  // Stat tiles
  y = 700;
  const tiles = [
    ['BINGO LINES', `${sum.totalLines}`],
    ['PREDICTIONS', sum.predAvg == null ? '—' : `${sum.predAvg}/100`],
    ['NEXT BALL', sum.qf.n ? `${sum.qf.acc}%` : '—']
  ];
  const sub = [
    `${sum.fullHouses} full house${sum.fullHouses === 1 ? '' : 's'}`,
    sum.preds.filter((p) => p.scored).map((p) => `${p.short} ${p.score}`).join(' · ') || 'not scored',
    sum.qf.n ? `${sum.qf.correct}/${sum.qf.n} · best streak ${sum.qf.best}` : 'no balls called'
  ];
  tiles.forEach(([label, val], k) => {
    const x = x0 + k * (cw + gap);
    ctx.fillStyle = GOLD; rr(ctx, x, y, cw, 210, 26); ctx.fill();
    ctx.fillStyle = DEEP;
    ctx.font = `800 26px ${FONT}`; ctx.fillText(label, x + 24, y + 48);
    let fs = 76;
    do { ctx.font = `900 ${fs}px ${FONT}`; fs -= 4; } while (ctx.measureText(val).width > cw - 48 && fs > 30);
    ctx.fillText(val, x + 24, y + 135);
    ctx.font = `600 22px ${FONT}`;
    const s = sub[k];
    ctx.fillText(ctx.measureText(s).width > cw - 40 ? s.slice(0, 22) + '…' : s, x + 24, y + 180);
  });

  // Highlights
  y = 985;
  ctx.fillStyle = GOLD; ctx.font = `800 34px ${FONT}`;
  ctx.fillText('HIGHLIGHTS', 70, y);
  y += 20;
  ctx.font = `600 34px ${FONT}`;
  if (!sum.highlights.length) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('A quiet day in the stands.', 70, y + 50);
  }
  for (const h of sum.highlights) {
    const text = `${h.text}${h.tag ? ' ' + h.tag : ''}`.trim();
    const lines = wrap(ctx, text, W - 70 - 200).slice(0, 2);
    if (y + 50 * lines.length > H - 120) break;
    ctx.fillStyle = GOLD; ctx.font = `800 34px ${FONT}`;
    ctx.fillText(timeStamp(h.t), 70, y + 50);
    ctx.fillStyle = WHITE; ctx.font = `600 34px ${FONT}`;
    lines.forEach((l, i) => ctx.fillText(l, 200, y + 50 + i * 44));
    y += 20 + 44 * lines.length;
  }

  // Footer
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = `600 26px ${FONT}`;
  ctx.fillText(group ? `${group.name} · mates game ${group.code}` : 'Played live at the MCG', 70, H - 60);
  ctx.textAlign = 'right';
  ctx.fillText(new Date().toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }), W - 70, H - 60);
  return c;
}

export async function shareImage(dayNum, sum, group = null) {
  const canvas = drawSummary(dayNum, sum, group);
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
  const file = new File([blob], `boxing-day-bingo-day${dayNum}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `Boxing Day Bingo: Day ${dayNum}` });
      return 'shared';
    } catch (e) {
      if (e.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'downloaded';
}
