
# Sir Hengker — Terminal Party Game

Local pass-and-play web game (Undercover/Mr. White variant) with retro-terminal aesthetic, EN/ID toggle, no backend.

## Routes (TanStack Start)

- `/` — Landing page (replaces `src/routes/index.tsx` placeholder): title, "how to play", Play button → `/play`, Contact Developer form.
- `/play` — Full game state machine.

Real head metadata (title, description, og:*, twitter:card) on both routes — replace the `Lovable App` defaults in `__root.tsx`.

## Game state machine (`/play`)

Client-only React state (in-memory; only language persists in localStorage). Phases:

```text
setup → reveal → describe → vote → (hengker-guess?) → results
```

- **setup**: player count (≥3), names, sham count, include-Sir-Hengker toggle. Min/max shams derived from player count so peasants remain the majority at start.
- **reveal**: for each player, "Pass device to {Player}" gate → tap-to-reveal card (role + word; blank card for Sir Hengker) → auto-hide after ~5s countdown → confirm-and-pass.
- **describe**: terminal-style turn list; host taps "next" to advance. Sir Hengker never goes first (randomized order with that constraint).
- **vote**: tap the eliminated player (host-entered tally); reveal that player's role.
- **hengker-guess**: if Sir Hengker is voted out, prompt for a free-text guess of the peasant word (case/whitespace-insensitive). Correct → Hengker wins immediately.
- **win checks** after each elimination:
  - Peasants win if all shams + Hengker eliminated.
  - Non-peasant team wins if non-peasants ≥ remaining peasants.
- **results**: reveal all roles/words, winner banner, "Play again (same players, new pair)" and "Back to setup".

Pair selection avoids repeating the previous pair in the same session.

## Word bank

`src/lib/wordBank.ts` — plain TS, structured for trivial expansion:

```ts
export type WordPair = { id: string; peasant: { en: string; id: string }; sham: { en: string; id: string } };
export type Category = { id: string; name: { en: string; id: string }; pairs: WordPair[] };
export const wordBank: Category[] = [ /* Food, Animals, Places, Objects, Movies */ ];
```

Seed 8–12 pairs per category across 5 categories.

## i18n

`src/lib/i18n.ts` — flat `{ en, id }` dictionary + `useLang()` hook backed by `localStorage("hengker.lang")`. All UI strings via `t(key)`. Toggle on setup screen.

## Terminal UI

- Fonts: JetBrains Mono via `<link>` in `__root.tsx` head (never `@import` remote in CSS).
- Tokens in `src/styles.css` under `@theme inline` (oklch): dark bg, phosphor green primary, amber accent.
- Primitives in `src/components/terminal/`: `TerminalFrame` (optional scanline overlay), `Prompt` (blinking caret), `TerminalButton` (large tap targets), `TerminalInput`, `Countdown`.
- Mobile-first responsive; grid + `min-w-0` + `shrink-0` for header rows.
- Reduced-motion respected for blink/scanline; strong contrast throughout.

## Contact form (in-app, no email client)

Simple built-in form on the landing page — sender name + message, no external mail app.

- Fields: `name` (required, trimmed, ≤ 80 chars), `message` (required, trimmed, ≤ 1000 chars).
- Zod validation client-side with inline terminal-styled error prompts (`> ERROR: NAME REQUIRED_`).
- Submission: stored locally in `localStorage("hengker.messages")` as an append-only array of `{ id, name, message, createdAt }`. On success, show a terminal confirmation (`> MESSAGE LOGGED. THANK YOU, {NAME}_`) and clear the form.
- No network calls, no mailto, no backend. A short note under the form explains messages are stored locally on this device only (so expectations are clear). Structure leaves an easy seam to swap in a real transport later.

## File plan

- edit `src/routes/__root.tsx` — head metadata + JetBrains Mono `<link>` + dark body.
- edit `src/routes/index.tsx` — landing page (replace placeholder).
- new `src/routes/play.tsx` — game state machine host.
- new `src/components/terminal/*` — UI primitives.
- new `src/components/game/*` — Setup, Reveal, Describe, Vote, HengkerGuess, Results.
- new `src/components/ContactForm.tsx` — built-in contact form with zod validation + localStorage log.
- new `src/lib/wordBank.ts`, `src/lib/i18n.ts`, `src/lib/game.ts`, `src/hooks/useGame.ts`.
- edit `src/styles.css` — terminal tokens + optional scanline utility.

## Out of scope

No auth, no DB, no Lovable Cloud, no server functions. Pure client SPA on TanStack Start routes.
