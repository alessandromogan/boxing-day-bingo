# Boxing Day Bingo 🏏

A play-along companion game for a day at the Boxing Day Test at the MCG. It doesn't keep score of the match; it's a game to play while you watch.

- **Bingo**: a 5×5 card per session (Morning / Afternoon / Evening), dealt from 71 cricket and crowd moments. Lines and full house set off confetti.
- **Predict**: before the session, lock in runs, wickets, next batter out and a wildcard. At the break, enter what happened and get a score out of 100 (runs 40, wickets 25, next out 20, wildcard 15).
- **Next Ball**: call Dot / Run / Boundary / Wicket, then tap what happened. Tracks streak, best streak and accuracy.
- **Log**: quick notes with automatic timestamps and emoji tags. ★ star the big moments.
- **Stumps**: an end-of-day summary, shared as a 1080×1350 PNG (opens the phone's share sheet, or downloads the image).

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
