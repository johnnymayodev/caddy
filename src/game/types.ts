import type { PlayerColor } from "@/game/playerColors";

export type Player = { id: string; name: string; color: PlayerColor };

/** Strokes for every player, keyed by player id. */
export type Strokes = Record<Player["id"], number>;

/** `strokes` is null until the hole is played. A hole is scored for every player or for nobody. */
export type Hole = { par: number | null; strokes: Strokes | null };

/** Unsaved scores for the current hole. */
export type Draft = { par: number | null; strokes: Partial<Strokes> };

export type Game = {
  players: Player[];
  holes: Hole[];
  draft: Draft | null;
  status: "playing" | "finished";
};

export type Standing = { player: Player; place: number; total: number; vsPar: number | null };
