import type { Draft, Game, Hole, Player } from "@/game/types";
import { PLAYER_COLORS } from "@/game/playerColors";

export const STORAGE_KEY = "caddy:game:v1";

type GameStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

// Reading `localStorage` itself can throw when the browser blocks storage, so it is only touched inside a try.
const browserStorage = (): GameStorage => localStorage;

/** The saved game, or null when there is none, it is unreadable, or storage is blocked. */
export function loadGame(getStorage = browserStorage): Game | null {
  try {
    const value: unknown = JSON.parse(getStorage().getItem(STORAGE_KEY) ?? "null");
    return isGame(value) ? value : null;
  } catch {
    return null;
  }
}

/** Saves the game, or clears it when null. If storage is blocked or full, play continues in memory. */
export function storeGame(game: Game | null, getStorage = browserStorage): void {
  try {
    if (game) getStorage().setItem(STORAGE_KEY, JSON.stringify(game));
    else getStorage().removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do: the game is still in memory.
  }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isCount = (value: unknown) => Number.isInteger(value) && Number(value) > 0;

const isPar = (value: unknown) => value === null || isCount(value);

function isPlayer(value: unknown): value is Player {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    PLAYER_COLORS.some((color) => color === value.color)
  );
}

function isHole(value: unknown, players: Player[]): value is Hole {
  if (!isObject(value) || !isPar(value.par)) return false;
  const { strokes } = value;
  return strokes === null || (isObject(strokes) && players.every(({ id }) => isCount(strokes[id])));
}

function isDraft(value: unknown): value is Draft {
  return isObject(value) && isPar(value.par) && isObject(value.strokes) && Object.values(value.strokes).every(isCount);
}

function isGame(value: unknown): value is Game {
  if (!isObject(value)) return false;
  const { players, holes, draft, status } = value;
  return (
    Array.isArray(players) &&
    players.length > 0 &&
    players.every(isPlayer) &&
    Array.isArray(holes) &&
    holes.length > 0 &&
    holes.every((hole) => isHole(hole, players)) &&
    (draft === null || isDraft(draft)) &&
    (status === "playing" || status === "finished")
  );
}
