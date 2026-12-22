import { PLAYER_COLORS } from "@/game/playerColors";
import type { PlayerColor } from "@/game/playerColors";

export const MAX_PLAYERS = PLAYER_COLORS.length;
export const MAX_HOLES = 36;
export const MAX_NAME_LENGTH = 12;

/** One entry per name: what to fix, or null when the name is fine. Of two matching names, the later one is wrong. */
export function nameErrors(names: string[]): (string | null)[] {
  const keys = names.map((name) => name.trim().toLowerCase());
  return keys.map((key, index) => {
    if (!key) return "Type a name";
    return keys.indexOf(key) < index ? "Name already used" : null;
  });
}

/** The first color nobody has. Always exists while there are fewer than MAX_PLAYERS players. */
export function nextColor(used: PlayerColor[]): PlayerColor {
  return PLAYER_COLORS.find((color) => !used.includes(color)) ?? PLAYER_COLORS[0];
}
