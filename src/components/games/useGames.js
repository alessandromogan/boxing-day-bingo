import { useCallback } from 'react';
import { GAME_NAMES } from '../../games/logic.js';

// Small helpers shared by the minigames.
export function useGames(app, set, notify) {
  const g = app.games;
  const opp = g.opponent.trim() || 'Opponent';
  const up = useCallback((fn) => set((n) => fn(n.games)), [set]);
  const record = useCallback((game, r, me, them) => {
    set((n) => {
      n.games.tally[r] += 1;
      n.games.results.push({ game, r, me, them, t: Date.now() });
      n.games.results = n.games.results.slice(-30);
    });
    const name = GAME_NAMES[game];
    if (r === 'w') notify(`🏆 You win ${name}!`, { party: true });
    else if (r === 'l') notify(`${opp} wins ${name}`);
    else notify(`${name}: a draw`);
  }, [set, notify, opp]);
  return { g, opp, up, record };
}
