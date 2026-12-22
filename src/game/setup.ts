import { PLAYER_COLORS } from "@/game/playerColors";
import type { PlayerColor } from "@/game/playerColors";

export const MAX_PLAYERS = PLAYER_COLORS.length;
export const MAX_HOLES = 36;
export const MAX_NAME_LENGTH = 12;

/**
 * One entry per name: what to fix, or null when the name is fine. Of two matching names, the later one is wrong.
 * Blank names are left out of the game, so they only matter when there is no other name, or when `required` says
 * someone is meant to be there.
 */
export function nameErrors(names: string[], required: boolean[] = []): (string | null)[] {
  const keys = names.map((name) => name.trim().toLowerCase());
  return keys.map((key, index) => {
    if (!key) return required[index] || (index === 0 && keys.every((other) => !other)) ? "Type a name" : null;
    return keys.indexOf(key) < index ? "Name already used" : null;
  });
}

/** Gives the player at `index` a color. Whoever already had it gets that player's old color, so no two ever match. */
export function pickColor<T extends { color: PlayerColor }>(players: T[], index: number, color: PlayerColor): T[] {
  const old = players[index].color;
  return players.map((player, i) => {
    if (i === index) return { ...player, color };
    return player.color === color ? { ...player, color: old } : player;
  });
}

/** The first color nobody has. Always exists while there are fewer than MAX_PLAYERS players. */
export function nextColor(used: PlayerColor[]): PlayerColor {
  return PLAYER_COLORS.find((color) => !used.includes(color)) ?? PLAYER_COLORS[0];
}
