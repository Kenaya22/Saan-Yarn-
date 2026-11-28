# Saan ’Yarn? — Design & Build Plan

> **Saan ’Yarn?** means “Where’s that?”, which is exactly what each round asks.

A fast, beautiful Philippine geography guessing game. Read the clues, name the province, beat the clock.

| Item | Detail |
|---|---|
| Type | Casual quiz game (single player, daily challenge) |
| Platform | Web app (mobile-first), installable as PWA |
| Audience | Filipinos of all ages, students, travelers, balikbayans |
| Session length | 2–5 minutes per round |
| Visual style | “Tropical Glass”: deep sea-teal, sunset coral, frosted cards |
| Repo name | `saan-yarn` |

*Prepared for Andrea C. Olarte. Use this document as the single reference for style, format and flow when building in Claude Code.*

### Naming notes

- **Display name:** `Saan ’Yarn?` (typographic apostrophe ’, question mark included). ’Yarn is short for *iyan* (“that”).
- **Plain-text / code name:** `Saan 'Yarn?` where curly quotes aren’t practical.
- **Slug:** `saan-yarn` (package name, storage key prefix, PWA id).
- **PWA short name:** `Saan ’Yarn?` (fits the 12-character home-screen limit).

## Contents

1. Concept
2. User Flow
3. Screens & Tabs
4. Visual Style Guide
5. Content & Data
6. Tech Stack & Project Setup
7. Build Phases
8. GitHub Workflow
9. Claude Code Kickoff Prompt
10. Done Checklist

## 01 Concept

Each round shows up to three clues about a Philippine province: a food, a festival, a landmark or a fun fact — and asks one question: *Saan ’yarn?* The faster you guess (with fewer clues), the more points you earn. Every correct answer lights up that province on a stylized **tile map** built from rounded hexagons, so your progress becomes a colorful picture of the country.

### Core loop

1. See Clue 1 (e.g. “Home of the Pahiyas Festival”) under the prompt “Saan ’yarn?”
2. Type or pick the province (4 choices in Easy, typing in Hard)
3. Wrong or unsure? Reveal Clue 2, then Clue 3 (points drop each time)
4. Correct → tile lights up, combo grows, next question
5. After 10 questions → results, stars, share card

### Game modes

| Mode | How it works | Unlock |
|---|---|---|
| Classic | 10 random provinces, 3 clues each, 20 seconds per clue | Start |
| Daily ’Yarn | Same 5 provinces for everyone today; one attempt; streak counter | Start |
| Region Run | Pick a region (Luzon, Visayas, Mindanao, or one of the 17 regions); clear all its provinces | After 3 Classic games |
| Speed ’Yarn | 60 seconds, one clue only, as many as you can | After 10 correct answers |
| Collect ’Em All | Long-term: light every province on the tile map | Always running |

### Scoring

| Event | Points | Notes |
|---|---|---|
| Correct on Clue 1 | 300 | Plus time bonus: 5 pts per second left |
| Correct on Clue 2 | 200 | Plus time bonus |
| Correct on Clue 3 | 100 | Plus time bonus |
| Combo multiplier | ×1.0 → ×2.0 | +0.25 per consecutive correct answer, resets on a miss |
| Perfect round (10/10) | +1,000 | Gold star badge |
| Stars | 1–3 | 1★ = 5 correct, 2★ = 8 correct, 3★ = 10 correct |

## 02 User Flow

1. **Splash** (1.5 s): “Saan ’Yarn?” logo animates in with a wave sweep; the question mark drops in last like a map pin
2. **Home:** Play button, Daily ’Yarn card with countdown, streak flame, map progress ring
3. **Mode Select:** cards for Classic, Region Run, Speed ’Yarn (locked modes show a lock and how to unlock)
4. **Difficulty:** Easy (multiple choice) or Hard (type with autocomplete)
5. **Question screen** (×10): clue card, timer ring, answer area, Reveal Clue button
6. **Answer feedback:** green burst or red shake, province fact card, Next
7. **Results:** score count-up, stars, accuracy, best combo, new tiles lit
8. **Share card** (generated with code) → Play again or Home

## 03 Screens & Tabs

Bottom tab bar on mobile (left sidebar on desktop) with four tabs:

| Tab | Purpose | Key elements |
|---|---|---|
| Play | Start games | Big Play button, Daily card, mode cards, streak flame |
| Map | Collection progress | Hex tile map grouped by region, tap a tile for its fact card, % complete ring |
| Stats | Personal records | High scores per mode, accuracy chart (SVG bars), best streak, hardest provinces |
| Settings | Preferences | Language (English / Filipino), sound, haptics, theme, reset progress |

### Question screen layout (top to bottom)

- **Top bar:** question 4/10, score, combo badge (×1.5), pause button
- **Prompt line:** “Saan ’yarn?” in small caps above the clues (English mode: “Where’s that?”)
- **Timer ring:** circular SVG ring that drains clockwise; turns coral under 5 seconds
- **Clue stack:** frosted glass cards; new clues slide up from below with a spring
- **Answer area:** 2×2 grid of choice buttons (Easy) or a text field with autocomplete list (Hard)
- **Reveal Clue button:** shows the point cost (“Reveal clue −100”)

## 04 Visual Style Guide

Theme name: **Tropical Glass**. Dark sea background with soft gradients, frosted cards, warm sunset accents. Feels like island travel at golden hour.

### Color tokens

| Token | Hex | Used for |
|---|---|---|
| `--bg` | `#06292E` | App background (deep sea) |
| `--bg-2` | `#0B3D44` | Gradient end, panels |
| `--primary` | `#14B8A6` | Primary buttons, lit tiles, progress |
| `--accent` | `#FF7A59` | Sunset coral: timer warning, highlights |
| `--gold` | `#FFC857` | Stars, combo badge, perfect rounds |
| `--success` | `#34D399` | Correct answer |
| `--danger` | `#F43F5E` | Wrong answer |
| `--text` | `#F0FDFA` | Main text |
| `--muted` | `#8BB8B6` | Secondary text, unlit tiles |

### Typography

| Role | Font | Size | Use |
|---|---|---|---|
| Display | Poppins ExtraBold | 40–56 px | Logo, scores, results |
| Heading | Poppins SemiBold | 22–28 px | Screen titles, clue text |
| Body | Inter Regular | 16 px | Facts, settings, labels |
| Numbers | Inter Tabular | 16–20 px | Timer, score (tabular figures so digits don’t jump) |

### Logo

- Wordmark “Saan ’Yarn?” in Poppins ExtraBold, `--text` color.
- The apostrophe and question mark use `--accent` (sunset coral); the dot of the “?” can be drawn as a small SVG map pin.
- No image files: the wordmark is live text plus inline SVG.

### Components

- **Glass card:** background `rgba(255,255,255,0.08)`, backdrop blur 16 px, 1 px border `rgba(255,255,255,0.15)`, radius 20 px
- **Primary button:** teal gradient, radius 16 px, height 56 px, presses down 2 px with a soft glow
- **Choice button:** glass card style; turns success-green or danger-red after answer
- **Hex tile:** SVG hexagon; unlit = muted outline, lit = teal fill with a glow pulse
- **Badge:** pill shape, gold background, dark text

### Motion

- Screen change: slide + fade, 250 ms
- Correct: tile pops (scale 1 → 1.15 → 1), confetti made of small SVG shapes
- Wrong: card shake 300 ms, haptic buzz on phones
- Score: numbers count up over 800 ms
- Background: slow-moving gradient “waves” (CSS animation, 20 s loop)

### Accessibility & quality rules

- Text contrast at least 4.5:1 against its background; never rely on color alone (add an icon or label).
- Tap targets at least 44 × 44 px; spacing of 8 px between targets.
- Full keyboard support on desktop; visible focus ring using the accent color.
- Respect “reduce motion”: swap springs and confetti for simple fades.
- Every screen works at 360 px wide without horizontal scrolling.

## 05 Content & Data

All 82 provinces (check the latest official count from the PSA before launch) stored in one JSON file. Each needs at least 3 clues and 1 fun fact. Write clues so they are fair: the first is the hardest, the third is the most obvious.

```json
// src/data/provinces.json (one entry)
{
  "id": "quezon",
  "name": "Quezon",
  "region": "CALABARZON",
  "island": "Luzon",
  "clues": [
    "Known for colorful kiping decorations every May",
    "Famous for lambanog and pancit habhab",
    "Its capital is Lucena City"
  ],
  "fact": "The Pahiyas Festival in Lucban honors San Isidro Labrador.",
  "tile": { "col": 6, "row": 9 }
}
```

### Saved player data

Stored in localStorage under the key `saan-yarn:v1`.

```js
{ version: 1, lit: ["quezon","cebu"], best: { classic: 4200 },
  streak: { count: 5, lastDate: "2026-11-28" }, settings: {...} }
```

### Daily challenge

Pick 5 provinces using a seeded random function based on today’s date (YYYY-MM-DD), so everyone gets the same set without a server.

## 06 Tech Stack & Project Setup

Everything is drawn with code: CSS gradients, SVG shapes, icons from a code icon set and animation. No image generation, no pixel art, no photo assets.

| Layer | Choice | Why |
|---|---|---|
| Build tool | Vite + React + TypeScript | Fast dev server, typed code, easy GitHub Pages deploy |
| Styling | Tailwind CSS + CSS variables | Design tokens in one place; dark/light themes |
| Motion | Framer Motion | Smooth screen transitions, springs, micro-interactions |
| Icons | lucide-react | Clean line icons drawn as SVG, no image files |
| State | Zustand | Small, simple global store |
| Storage | localStorage (versioned key) | Works offline, no backend or login needed |
| Install | vite-plugin-pwa | Add to phone home screen, offline play/use |
| Testing | Vitest | Unit tests for scoring, rules and math |

### Folder structure

```
src/
  data/provinces.json
  components/ (GlassCard, TimerRing, HexTile, ChoiceButton, Logo)
  screens/ (Home, ModeSelect, Question, Results, Map, Stats, Settings)
  game/ (scoring.ts, daily.ts, engine.ts)
  store/ (useGame.ts, useProgress.ts)
  styles/tokens.css
```

## 07 Build Phases

| Phase | Deliverable | Version |
|---|---|---|
| 1. Core | Classic mode (Easy), 20 provinces, scoring, results screen, design tokens | v0.1 |
| 2. Content | All provinces, Hard mode with autocomplete, fact cards | v0.2 |
| 3. Map & Stats | Hex tile map, Stats tab, local saving | v0.3 |
| 4. Daily & Modes | Daily ’Yarn, Region Run, Speed ’Yarn, streaks | v0.4 |
| 5. Polish | Sounds, haptics, share card, PWA install, Filipino language | v1.0 |

## 08 GitHub Workflow

1. Create a new repository on GitHub named **saan-yarn** (public, with README).
2. In Claude Code, clone it, then paste the kickoff prompt from the next section.
3. Work one build phase per branch (for example **phase-1-core**). Commit after each working feature.
4. Open a pull request per phase, review it, then merge into **main**.
5. Turn on GitHub Pages with a GitHub Actions workflow that runs **npm run build** and publishes the **dist** folder.
6. Tag each finished phase as a release (v0.1, v0.2, v1.0) so you can roll back anytime.

### Commit message format

```
feat: add daily challenge screen
fix: timer not resetting on retry
style: update card shadows to design tokens
docs: update README with screenshots
```

## 09 Claude Code Kickoff Prompt

Copy this into Claude Code after cloning the repo. This plan lives at `docs/PLAN.md`, so Claude Code can read it directly.

```
Build "Saan 'Yarn?" following the plan in docs/PLAN.md.
("Saan 'Yarn?" means "Where's that?" — use it as the question prompt in each round.)
Stack: Vite + React + TypeScript + Tailwind + Framer Motion + Zustand.
Rules:
- No image files or pixel art. Draw everything with CSS, SVG and icons.
- Put all colors, radii, shadows and fonts in CSS variables from the
  Visual Style Guide section. Never hard-code a color in a component.
- Mobile-first (360px wide), then tablet and desktop.
- Save data to localStorage under "saan-yarn:v1" with a version number for migrations.
- Start with Phase 1 only: Classic mode in Easy difficulty with 20 provinces, scoring,
  and the results screen.
- When Phase 1 works, commit, push, and stop so I can review.
Also add a GitHub Actions workflow that deploys to GitHub Pages.
```

## 10 Done Checklist

- [ ] A full round plays with no errors on a phone
- [ ] Score math matches the Scoring table
- [ ] Daily set is the same on two different devices
- [ ] Progress survives closing the browser
- [ ] Every color in the app comes from a token
- [ ] Installs to the home screen and works offline
- [ ] The name shows as “Saan ’Yarn?” everywhere (title bar, splash, PWA manifest, share card)
