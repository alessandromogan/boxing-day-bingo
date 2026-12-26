# Boxing Day Bingo 🏏

A play-along companion game for a day at the Boxing Day Test at the MCG. It doesn't keep score of the match; it's a game to play while you watch.

- **Bingo**: a 5×5 card per session (Morning / Afternoon / Evening), dealt from 74 cricket and crowd moments. Lines and full house set off confetti.
- **Predict**: before the session, lock in runs, wickets, next batter out and a wildcard. At the break, enter what happened and get a score out of 100 (runs 40, wickets 25, next out 20, wildcard 15).
- **Next Ball**: call Dot / Run / Boundary / Wicket, then tap what happened. Tracks streak, best streak and accuracy.
- **Log**: quick notes with automatic timestamps and emoji tags. ★ star the big moments.
- **Stumps**: an end-of-day summary with a Day score (10 per bingo line, +30 per full house, prediction scores added up, 2 per correct Next Ball call), shared as a 1080×1350 PNG (opens the phone's share sheet, or downloads the image).
- **My squares**: add your own squares. Up to 8 of them go on every new card.
- **Play with mates**: start or join a game with a 5-letter code. Everyone on the code gets the same squares each session in their own layout, so lines land differently. It works offline: the code does the matching. Each card shows a check code next to the game code, and mates with the same check have the same squares. Unticked mates cards re-deal themselves after an update, and the app version is shown under ⚙️.
- **Live clock**: before the Test, a days / hours / minutes / seconds countdown to the Boxing Day first ball (10:30, 26 Dec). During the Test, a to-the-second countdown to lunch, tea and stumps, using the scheduled MCG times on Melbourne time.
- **Reminders**: water every hour and sunscreen every 2 hours during play on Test days, shown while the app is open (⚙️ to turn off).
- **My days** (⚙️): choose the days you are at the ground (default Days 2–5). Hidden days are cleared. The countdown targets your first day, reminders only show on your days, and from 26 to 30 December the app opens on today's day (or your next one).

Days 1–5 are saved separately in `localStorage`. The app works offline after the first visit (PWA, service worker precache). It has a ☀️ sun mode (high-contrast light) and a 🌙 night mode for the evening session.

## Run

```bash
npm install
npm run dev        # http://localhost:5173 (also on your LAN via --host)
npm run build      # outputs dist/
npm run preview    # serve the production build
```

## Use it at the ground

Service workers need HTTPS, so host `dist/` on any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages). `base: './'` means it works from a subfolder too. Open it once with signal, then choose **Add to Home Screen**. After that it runs with no signal at all.
