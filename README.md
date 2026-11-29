# Saan ’Yarn?

*“Where’s that?”* — a fast, beautiful Philippine geography guessing game. Read the clues, name the province, beat the clock.

**Status: v0.4 (Phases 1–4).** 82 provinces; Classic, Daily ’Yarn, Region Run and Speed ’Yarn; Easy and Hard; hex tile map; stats; sound and music. Next: Phase 5 (Filipino language, offline install, share image).

## Play locally

```bash
npm install
npm run dev
```

Then open the URL it prints. `npm test` runs the scoring and game-flow tests; `npm run build` makes the production build in `dist/`.

## How to play

| Mode | How it works | Unlock |
|---|---|---|
| Classic | 10 random provinces, 3 clues each, 20 s per clue | Start |
| Daily ’Yarn | Same 5 provinces for everyone today, one try, streak counter, shareable result | Start |
| Region Run | Clear every province in a region or island group | After 3 Classic games |
| Speed ’Yarn | 60 seconds, one clue each, as many as you can | After 10 correct answers |

Easy gives four choices; Hard makes you type the province (with autocomplete).

Scoring in Classic, Daily and Region Run:

| | |
|---|---|
| Correct on clue 1 / 2 / 3 | 300 / 200 / 100 points, plus 5 per second left |
| Wrong pick | That choice is crossed out and the next clue appears |
| Combo | ×1.0 → ×2.0, +0.25 per correct answer in a row; resets on a miss |
| Perfect round | +1,000 |

Keyboard: **1–4** pick an answer, **R** reveals a clue, **Enter** goes to the next question, **Esc** pauses.

## Deploying

`.github/workflows/deploy.yml` tests, builds and publishes to GitHub Pages on every push to `main`. In the repo’s **Settings → Pages**, set **Source** to **GitHub Actions** once.

## Docs

- Design & build plan: [docs/PLAN.md](docs/PLAN.md) ([PDF](docs/Saan_Yarn_Plan.pdf))
