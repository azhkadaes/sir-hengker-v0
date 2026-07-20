import { createFileRoute, Link } from "@tanstack/react-router";
import { useReducer, useState } from "react";
import { TerminalFrame, Prompt, TerminalButton, TerminalInput } from "@/components/terminal";
import { useLang, type Lang } from "@/lib/i18n";
import {
  assignRoles,
  describeOrder,
  checkWin,
  maxShams,
  normalizeGuess,
  type Player,
  type Role,
} from "@/lib/game";
import { pickRandomPair, wordFor, type WordPair } from "@/lib/wordBank";

export const Route = createFileRoute("/play")({
  head: () => ({
    meta: [
      { title: "Play — Sir Hengker" },
      { name: "description", content: "Play Sir Hengker: pass-and-play hidden-role party game." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PlayPage,
});

/* --------------------------- State Machine --------------------------- */

type Phase =
  "setup" | "pass" | "reveal" | "describe" | "vote" | "eliminated" | "hengker-guess" | "results";

type GameState = {
  phase: Phase;
  players: Player[];
  pair: WordPair | null;
  lastPairId?: string;
  revealRoles: boolean;
  revealIndex: number; // which player is currently seeing card
  describeOrder: Player[];
  describeTurn: number;
  lastEliminated?: Player;
  winner?: "peasants" | "shams" | "hengker" | null;
};

type Action =
  | { type: "START"; players: Player[]; pair: WordPair; revealRoles: boolean }
  | { type: "READY_TO_REVEAL" }
  | { type: "NEXT_PLAYER" }
  | { type: "BEGIN_DESCRIBE"; order: Player[] }
  | { type: "NEXT_DESCRIBE" }
  | { type: "GO_VOTE" }
  | { type: "ELIMINATE"; playerId: string }
  | { type: "AFTER_ELIMINATION"; winner: GameState["winner"]; nextPhase: Phase }
  | { type: "HENGKER_GUESS_RESULT"; correct: boolean }
  | { type: "REPLAY"; pair: WordPair; players: Player[] }
  | { type: "RESET" };

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "START":
      return {
        ...state,
        phase: "pass",
        players: action.players,
        pair: action.pair,
        lastPairId: action.pair.id,
        revealRoles: action.revealRoles,
        revealIndex: 0,
      };
    case "READY_TO_REVEAL":
      return { ...state, phase: "reveal" };
    case "NEXT_PLAYER": {
      const next = state.revealIndex + 1;
      if (next >= state.players.length) {
        const order = describeOrder(state.players);
        return { ...state, phase: "describe", describeOrder: order, describeTurn: 0 };
      }
      return { ...state, phase: "pass", revealIndex: next };
    }
    case "BEGIN_DESCRIBE":
      return { ...state, phase: "describe", describeOrder: action.order, describeTurn: 0 };
    case "NEXT_DESCRIBE":
      return { ...state, describeTurn: state.describeTurn + 1 };
    case "GO_VOTE":
      return { ...state, phase: "vote" };
    case "ELIMINATE": {
      const players = state.players.map((p) =>
        p.id === action.playerId ? { ...p, eliminated: true } : p,
      );
      const victim = players.find((p) => p.id === action.playerId)!;
      return { ...state, players, lastEliminated: victim, phase: "eliminated" };
    }
    case "AFTER_ELIMINATION":
      return { ...state, winner: action.winner, phase: action.nextPhase };
    case "HENGKER_GUESS_RESULT":
      return {
        ...state,
        winner: action.correct ? "hengker" : "peasants",
        phase: "results",
      };
    case "REPLAY":
      return {
        ...state,
        phase: "pass",
        players: action.players,
        pair: action.pair,
        lastPairId: action.pair.id,
        revealRoles: state.revealRoles,
        revealIndex: 0,
        describeOrder: [],
        describeTurn: 0,
        lastEliminated: undefined,
        winner: null,
      };
    case "RESET":
      return { ...state, phase: "setup", players: [], pair: null, winner: null };
    default:
      return state;
  }
}

function initialState(): GameState {
  return {
    phase: "setup",
    players: [],
    pair: null,
    revealRoles: false,
    revealIndex: 0,
    describeOrder: [],
    describeTurn: 0,
  };
}

/* --------------------------- Page --------------------------- */

function PlayPage() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  return (
    <main className="min-h-svh bg-background px-3 py-6 font-mono text-foreground sm:px-6 sm:py-8">
      <div className="flex min-h-[calc(100svh-3rem)] items-center sm:min-h-[calc(100svh-4rem)]">
        <TerminalFrame title={`sir-hengker@play — ${state.phase}`}>
          {state.phase === "setup" && (
            <SetupScreen
              onStart={(players, pair, revealRoles) =>
                dispatch({ type: "START", players, pair, revealRoles })
              }
              lastPairId={state.lastPairId}
            />
          )}
          {state.phase === "pass" && (
            <PassScreen
              player={state.players[state.revealIndex]}
              onReady={() => dispatch({ type: "READY_TO_REVEAL" })}
            />
          )}
          {state.phase === "reveal" && state.pair && (
            <RevealScreen
              player={state.players[state.revealIndex]}
              pair={state.pair}
              revealRoles={state.revealRoles}
              onDone={() => dispatch({ type: "NEXT_PLAYER" })}
            />
          )}
          {state.phase === "describe" && (
            <DescribeScreen
              order={state.describeOrder}
              turn={state.describeTurn}
              onNext={() => dispatch({ type: "NEXT_DESCRIBE" })}
              onVote={() => dispatch({ type: "GO_VOTE" })}
            />
          )}
          {state.phase === "vote" && (
            <VoteScreen
              players={state.players}
              onEliminate={(id) => dispatch({ type: "ELIMINATE", playerId: id })}
            />
          )}
          {state.phase === "eliminated" && state.lastEliminated && (
            <EliminatedScreen
              victim={state.lastEliminated}
              onContinue={() => {
                const players = state.players;
                const victim = state.lastEliminated!;
                // Sir Hengker eliminated -> guess phase
                if (victim.role === "hengker") {
                  dispatch({ type: "AFTER_ELIMINATION", winner: null, nextPhase: "hengker-guess" });
                  return;
                }
                const win = checkWin(players);
                if (win.kind === "peasants") {
                  dispatch({ type: "AFTER_ELIMINATION", winner: "peasants", nextPhase: "results" });
                } else if (win.kind === "shams") {
                  dispatch({ type: "AFTER_ELIMINATION", winner: "shams", nextPhase: "results" });
                } else {
                  // Continue: re-describe with remaining players
                  const order = describeOrder(players);
                  dispatch({ type: "BEGIN_DESCRIBE", order });
                }
              }}
            />
          )}
          {state.phase === "hengker-guess" && state.pair && (
            <HengkerGuessScreen
              pair={state.pair}
              onResult={(correct) => dispatch({ type: "HENGKER_GUESS_RESULT", correct })}
            />
          )}
          {state.phase === "results" && state.pair && (
            <ResultsScreen
              players={state.players}
              pair={state.pair}
              winner={state.winner ?? null}
              onPlayAgain={() => {
                const fresh = state.players.map((p) => ({ ...p, eliminated: false }));
                // reshuffle roles among same names
                const names = fresh.map((p) => p.name);
                const shamCount = fresh.filter((p) => p.role === "sham").length;
                const includeHengker = fresh.some((p) => p.role === "hengker");
                const newPlayers = assignRoles(names, shamCount, includeHengker);
                const pair = pickRandomPair(state.lastPairId);
                dispatch({ type: "REPLAY", pair, players: newPlayers });
              }}
              onNewGame={() => dispatch({ type: "RESET" })}
            />
          )}
        </TerminalFrame>
      </div>
    </main>
  );
}

/* --------------------------- Setup --------------------------- */

function LangSwitch() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs uppercase text-muted-foreground">&gt; {t("setup.language")}:</span>
      {(["en", "id"] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={
            "rounded border px-2 py-1 text-xs uppercase " +
            (lang === l
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border/60 text-muted-foreground hover:border-primary hover:text-primary")
          }
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function SetupScreen({
  onStart,
  lastPairId,
}: {
  onStart: (players: Player[], pair: WordPair, revealRoles: boolean) => void;
  lastPairId?: string;
}) {
  const { t } = useLang();
  const [names, setNames] = useState<string[]>(["", "", ""]);
  const [includeHengker, setIncludeHengker] = useState(true);
  const [revealRoles, setRevealRoles] = useState(false);
  const [shamCount, setShamCount] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const capShams = maxShams(names.length, includeHengker);
  const effectiveShams = Math.min(shamCount, capShams);

  const addPlayer = () => setNames((n) => [...n, ""]);
  const removePlayer = (i: number) =>
    setNames((n) => (n.length > 3 ? n.filter((_, idx) => idx !== i) : n));
  const updateName = (i: number, v: string) =>
    setNames((n) => n.map((x, idx) => (idx === i ? v : x)));

  const start = () => {
    setError(null);
    if (names.length < 3) return setError(t("setup.minPlayers"));
    const trimmed = names.map((n) => n.trim());
    if (trimmed.some((n) => !n)) return setError(t("setup.needNames"));
    const peasantCount = trimmed.length - effectiveShams - (includeHengker ? 1 : 0);
    if (peasantCount <= effectiveShams + (includeHengker ? 1 : 0)) {
      return setError(t("setup.invalidRoles"));
    }
    const players = assignRoles(trimmed, effectiveShams, includeHengker);
    const pair = pickRandomPair(lastPairId);
    onStart(players, pair, revealRoles);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:items-center sm:justify-between">
        <div className="min-w-0">
          <Link to="/" className="text-xs text-muted-foreground hover:text-primary">
            {t("setup.back")}
          </Link>
          <h2 className="mt-1 text-2xl font-bold text-primary sm:text-3xl">
            &gt; {t("setup.title")}
          </h2>
        </div>
        <div className="shrink-0">
          <LangSwitch />
        </div>
      </header>

      <section className="flex flex-col gap-3">
        <p className="text-xs uppercase text-muted-foreground">
          &gt; {t("setup.players")} [{names.length}]
        </p>
        <div className="flex flex-col gap-2">
          {names.map((n, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <TerminalInput
                value={n}
                onChange={(e) => updateName(i, e.target.value)}
                placeholder={`${t("setup.playerPlaceholder")} #${i + 1}`}
                maxLength={20}
              />
              <button
                type="button"
                onClick={() => removePlayer(i)}
                disabled={names.length <= 3}
                className="shrink-0 rounded border border-border/60 px-2 py-2 text-xs uppercase text-muted-foreground hover:border-destructive hover:text-destructive disabled:opacity-30"
                aria-label={`${t("setup.remove")} ${i + 1}`}
              >
                X
              </button>
            </div>
          ))}
        </div>
        <TerminalButton type="button" variant="ghost" onClick={addPlayer}>
          {t("setup.addPlayer")}
        </TerminalButton>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label className="text-xs uppercase text-muted-foreground">
            &gt; {t("setup.shams")} [{effectiveShams}/{capShams}]
          </label>
          <div className="flex items-center gap-2">
            <TerminalButton
              type="button"
              variant="ghost"
              onClick={() => setShamCount((s) => Math.max(1, s - 1))}
            >
              -
            </TerminalButton>
            <span className="min-w-8 text-center text-xl text-primary">{effectiveShams}</span>
            <TerminalButton
              type="button"
              variant="ghost"
              onClick={() => setShamCount((s) => Math.min(capShams, s + 1))}
            >
              +
            </TerminalButton>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-xs uppercase text-muted-foreground">
            &gt; {t("setup.hengker")}
          </label>
          <div className="flex items-center gap-2">
            <TerminalButton
              type="button"
              variant={includeHengker ? "accent" : "ghost"}
              onClick={() => setIncludeHengker(true)}
            >
              {t("common.yes")}
            </TerminalButton>
            <TerminalButton
              type="button"
              variant={!includeHengker ? "accent" : "ghost"}
              onClick={() => setIncludeHengker(false)}
            >
              {t("common.no")}
            </TerminalButton>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <label className="text-xs uppercase text-muted-foreground">
            &gt; {t("setup.revealRoles")}
          </label>
          <div className="flex items-center gap-2">
            <TerminalButton
              type="button"
              variant={revealRoles ? "accent" : "ghost"}
              onClick={() => setRevealRoles(true)}
            >
              {t("common.yes")}
            </TerminalButton>
            <TerminalButton
              type="button"
              variant={!revealRoles ? "accent" : "ghost"}
              onClick={() => setRevealRoles(false)}
            >
              {t("common.no")}
            </TerminalButton>
          </div>
        </div>
      </section>

      {error && <Prompt tone="danger">ERROR: {error}</Prompt>}

      <TerminalButton type="button" variant="primary" full onClick={start}>
        {t("setup.start")}
      </TerminalButton>
    </div>
  );
}

/* --------------------------- Pass / Reveal --------------------------- */

function PassScreen({ player, onReady }: { player: Player; onReady: () => void }) {
  const { t } = useLang();
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-8 text-center">
      <Prompt tone="dim" className="justify-center">
        {t("reveal.passTo")}
      </Prompt>
      <h2 className="wrap-break-word text-4xl font-bold text-accent sm:text-5xl">
        {player.name.toUpperCase()}
        <span className="caret-blink" aria-hidden />
      </h2>
      <TerminalButton onClick={onReady} variant="primary">
        {t("reveal.ready")}
      </TerminalButton>
    </div>
  );
}

function RevealScreen({
  player,
  pair,
  revealRoles,
  onDone,
}: {
  player: Player;
  pair: WordPair;
  revealRoles: boolean;
  onDone: () => void;
}) {
  const { t, lang } = useLang();
  const [revealed, setRevealed] = useState(false);

  const roleLabel: Record<Role, string> = {
    peasant: t("role.peasant"),
    sham: t("role.sham"),
    hengker: t("role.hengker"),
  };

  const word =
    player.role === "hengker"
      ? null
      : wordFor(pair, player.role === "peasant" ? "peasant" : "sham", lang);

  return (
    <div className="flex min-h-[50vh] flex-col items-center gap-6 text-center">
      <Prompt tone="dim" className="justify-center">
        {player.name.toUpperCase()}
      </Prompt>

      {!revealed ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-4 flex min-h-64 w-full max-w-md flex-col items-center justify-center rounded border-2 border-dashed border-primary/60 bg-secondary/30 p-6 transition-colors hover:border-primary hover:bg-secondary/50 motion-reduce:transition-none"
        >
          <span className="text-xl uppercase text-primary caret-blink">{t("reveal.tap")}</span>
        </button>
      ) : (
        <div className="flex min-h-64 w-full max-w-md flex-col items-center justify-center gap-4 rounded border-2 border-primary bg-secondary/40 p-6">
          {(revealRoles || player.role === "hengker") && (
            <div>
              <p className="text-xs uppercase text-muted-foreground">&gt; {t("reveal.role")}</p>
              <p
                className={
                  "mt-1 text-2xl font-bold " +
                  (player.role === "hengker"
                    ? "text-destructive"
                    : player.role === "sham"
                      ? "text-accent"
                      : "text-primary")
                }
              >
                {roleLabel[player.role]}
              </p>
            </div>
          )}
          <div className="w-full border-t border-border/60 pt-4">
            <p className="text-xs uppercase text-muted-foreground">&gt; {t("reveal.word")}</p>
            <p className="mt-1 wrap-break-word text-3xl font-bold text-foreground">
              {word ?? (
                <span className="text-muted-foreground text-base italic">{t("reveal.noWord")}</span>
              )}
            </p>
          </div>
        </div>
      )}

      <TerminalButton onClick={onDone} variant="primary" full>
        {t("reveal.confirm")}
      </TerminalButton>
    </div>
  );
}

/* --------------------------- Describe --------------------------- */

function DescribeScreen({
  order,
  turn,
  onNext,
  onVote,
}: {
  order: Player[];
  turn: number;
  onNext: () => void;
  onVote: () => void;
}) {
  const { t } = useLang();
  const done = turn >= order.length;
  const current = order[Math.min(turn, order.length - 1)];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-primary sm:text-3xl">&gt; {t("describe.title")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("describe.hint")}</p>
      </div>

      <ol className="flex flex-col gap-2">
        {order.map((p, i) => {
          const isCurrent = i === turn;
          const isDone = i < turn;
          return (
            <li
              key={p.id}
              className={
                "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded border px-3 py-2.5 " +
                (isCurrent
                  ? "border-primary bg-secondary/40 text-primary"
                  : isDone
                    ? "border-border/40 text-muted-foreground line-through"
                    : "border-border/60 text-foreground")
              }
            >
              <span className="shrink-0 text-xs uppercase">{String(i + 1).padStart(2, "0")}</span>
              <span className="min-w-0 truncate">{p.name}</span>
              {isCurrent && (
                <span className="shrink-0 text-xs uppercase text-accent caret-blink">
                  {t("describe.turn")}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {!done && current && (
        <TerminalButton onClick={onNext} variant="primary" full>
          {t("describe.next")}
        </TerminalButton>
      )}
      <TerminalButton onClick={onVote} variant={done ? "primary" : "accent"} full>
        {t("describe.toVote")}
      </TerminalButton>
    </div>
  );
}

/* --------------------------- Vote --------------------------- */

function VoteScreen({
  players,
  onEliminate,
}: {
  players: Player[];
  onEliminate: (id: string) => void;
}) {
  const { t } = useLang();
  const alive = players.filter((p) => !p.eliminated);
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-primary sm:text-3xl">&gt; {t("vote.title")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("vote.hint")}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {alive.map((p) => (
          <TerminalButton key={p.id} variant="danger" onClick={() => onEliminate(p.id)}>
            {p.name}
          </TerminalButton>
        ))}
      </div>
    </div>
  );
}

function EliminatedScreen({ victim, onContinue }: { victim: Player; onContinue: () => void }) {
  const { t } = useLang();
  const roleLabel: Record<Role, string> = {
    peasant: t("role.peasant"),
    sham: t("role.sham"),
    hengker: t("role.hengker"),
  };
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-6 text-center">
      <Prompt tone="danger" className="justify-center">
        {t("vote.eliminated")}
      </Prompt>
      <h2 className="wrap-break-word text-4xl font-bold text-destructive">
        {victim.name.toUpperCase()}
      </h2>
      <p className="text-lg text-muted-foreground">
        &gt; {t("vote.was")}{" "}
        <span
          className={
            victim.role === "hengker"
              ? "text-destructive font-bold"
              : victim.role === "sham"
                ? "text-accent font-bold"
                : "text-primary font-bold"
          }
        >
          {roleLabel[victim.role]}
        </span>
      </p>
      <TerminalButton onClick={onContinue} variant="primary" full>
        {t("vote.continue")}
      </TerminalButton>
    </div>
  );
}

/* --------------------------- Hengker Guess --------------------------- */

function HengkerGuessScreen({
  pair,
  onResult,
}: {
  pair: WordPair;
  onResult: (correct: boolean) => void;
}) {
  const { t, lang } = useLang();
  const [guess, setGuess] = useState("");
  const target = wordFor(pair, "peasant", lang);

  const submit = () => {
    if (!guess.trim()) return;
    const correct = normalizeGuess(guess) === normalizeGuess(target);
    onResult(correct);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold text-destructive sm:text-3xl">
          &gt; {t("hengker.title")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("hengker.hint")}</p>
      </div>
      <TerminalInput
        value={guess}
        onChange={(e) => setGuess(e.target.value)}
        placeholder={t("hengker.placeholder")}
        maxLength={80}
        autoFocus
      />
      <TerminalButton onClick={submit} variant="accent" full disabled={!guess.trim()}>
        {t("hengker.submit")}
      </TerminalButton>
    </div>
  );
}

/* --------------------------- Results --------------------------- */

function ResultsScreen({
  players,
  pair,
  winner,
  onPlayAgain,
  onNewGame,
}: {
  players: Player[];
  pair: WordPair;
  winner: "peasants" | "shams" | "hengker" | null;
  onPlayAgain: () => void;
  onNewGame: () => void;
}) {
  const { t, lang } = useLang();
  const roleLabel: Record<Role, string> = {
    peasant: t("role.peasant"),
    sham: t("role.sham"),
    hengker: t("role.hengker"),
  };
  const winnerLabel =
    winner === "peasants"
      ? t("results.peasants")
      : winner === "shams"
        ? t("results.shams")
        : winner === "hengker"
          ? t("results.hengker")
          : "";

  const winnerTone =
    winner === "peasants"
      ? "text-primary"
      : winner === "shams"
        ? "text-accent"
        : "text-destructive";

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <Prompt tone="dim" className="justify-center">
          {t("results.title")}
        </Prompt>
        <p className="mt-2 text-xs uppercase text-muted-foreground">&gt; {t("results.winner")}</p>
        <h2 className={"mt-1 text-3xl font-bold sm:text-4xl " + winnerTone}>
          {winnerLabel}
          <span className="caret-blink" aria-hidden />
        </h2>
      </div>

      <div className="rounded border border-border/60 p-4">
        <p className="text-xs uppercase text-muted-foreground">&gt; {t("reveal.word")}</p>
        <div className="mt-1 grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-muted-foreground">{t("role.peasant")}</p>
            <p className="text-lg font-bold text-primary">{wordFor(pair, "peasant", lang)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{t("role.sham")}</p>
            <p className="text-lg font-bold text-accent">{wordFor(pair, "sham", lang)}</p>
          </div>
        </div>
      </div>

      <div>
        <p className="text-xs uppercase text-muted-foreground">&gt; {t("results.roster")}</p>
        <ul className="mt-2 flex flex-col gap-1.5">
          {players.map((p) => (
            <li
              key={p.id}
              className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 rounded border border-border/60 px-3 py-2"
            >
              <span className="min-w-0 truncate">{p.name}</span>
              <span
                className={
                  "shrink-0 text-xs uppercase " +
                  (p.role === "hengker"
                    ? "text-destructive"
                    : p.role === "sham"
                      ? "text-accent"
                      : "text-primary")
                }
              >
                {roleLabel[p.role]}
              </span>
              <span className="shrink-0 text-xs uppercase text-muted-foreground">
                {p.eliminated ? t("common.status.out") : t("common.status.alive")}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-2">
        <TerminalButton onClick={onPlayAgain} variant="primary" full>
          {t("results.playAgain")}
        </TerminalButton>
        <TerminalButton onClick={onNewGame} variant="ghost" full>
          {t("results.newGame")}
        </TerminalButton>
      </div>
    </div>
  );
}
