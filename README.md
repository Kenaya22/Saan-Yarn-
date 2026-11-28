# Saan ’Yarn?

*“Where’s that?”* — a fast, beautiful Philippine geography guessing game. Read the clues, name the province, beat the clock.

**Status: v0.2 (Phase 2).** All 82 provinces, Easy and Hard modes, sound effects and music, local saving.

## Play locally

```bash
npm install
npm run dev
```

Then open the URL it prints. `npm test` runs the scoring and game-flow tests; `npm run build` makes the production build in `dist/`.

## How to play

Each round has 10 provinces. You get one clue at a time, and 20 seconds per clue.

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
