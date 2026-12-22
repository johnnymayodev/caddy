/** Each name maps to a `--player-<name>` token in src/index.css. */
export const PLAYER_COLORS = ["blue", "orange", "purple", "teal", "pink", "yellow"] as const;

export type PlayerColor = (typeof PLAYER_COLORS)[number];
