export type Role = "peasant" | "sham" | "hengker";

export type Player = {
  id: string;
  name: string;
  role: Role;
  eliminated: boolean;
};

export function assignRoles(
  names: string[],
  shamCount: number,
  includeHengker: boolean,
): Player[] {
  const total = names.length;
  const hengkerCount = includeHengker ? 1 : 0;
  const peasantCount = total - shamCount - hengkerCount;

  const roles: Role[] = [
    ...Array(peasantCount).fill("peasant" as Role),
    ...Array(shamCount).fill("sham" as Role),
    ...Array(hengkerCount).fill("hengker" as Role),
  ];

  // Fisher-Yates shuffle roles
  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }

  return names.map((name, i) => ({
    id: `p-${i}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    role: roles[i],
    eliminated: false,
  }));
}

/**
 * Describing order — shuffled, but Sir Hengker never speaks first.
 */
export function describeOrder(players: Player[]): Player[] {
  const alive = players.filter((p) => !p.eliminated);
  const shuffled = [...alive];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (shuffled.length > 1 && shuffled[0].role === "hengker") {
    // swap with a random non-first slot
    const swapIdx = 1 + Math.floor(Math.random() * (shuffled.length - 1));
    [shuffled[0], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[0]];
  }
  return shuffled;
}

export type WinResult =
  | { kind: "none" }
  | { kind: "peasants" }
  | { kind: "shams" }
  | { kind: "hengker" };

/**
 * Standard win check (does NOT include the Hengker-guess-correct case;
 * that is handled separately by the caller).
 */
export function checkWin(players: Player[]): WinResult {
  const alive = players.filter((p) => !p.eliminated);
  const nonPeasantAlive = alive.filter((p) => p.role !== "peasant");
  const peasantAlive = alive.filter((p) => p.role === "peasant");

  if (nonPeasantAlive.length === 0) return { kind: "peasants" };
  if (nonPeasantAlive.length >= peasantAlive.length) return { kind: "shams" };
  return { kind: "none" };
}

export function maxShams(playerCount: number, includeHengker: boolean): number {
  // Peasants must be strictly more than the sum of shams + hengker.
  // peasants > shams + hengker  =>  shams < playerCount - hengker - shams
  // playerCount - shams - hengker > shams  =>  shams < (playerCount - hengker) / 2
  const nonHengker = playerCount - (includeHengker ? 1 : 0);
  return Math.max(1, Math.floor((nonHengker - 1) / 2));
}

export function normalizeGuess(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}
