import type { Dispatch, ReactNode } from "react";
import type { Draft, Game, Player, Strokes } from "@/game/types";
import { createContext, use, useEffect, useReducer } from "react";
import { createGame, endGame, resumeGame, saveHole } from "@/game/game";
import { loadGame, storeGame } from "@/game/storage";

export type GameAction =
  | { type: "start"; players: Omit<Player, "id">[]; holeCount: number }
  | { type: "saveDraft"; draft: Draft | null }
  | { type: "saveHole"; index: number; par: number | null; strokes: Strokes }
  | { type: "end" }
  | { type: "resume" };

export function gameReducer(game: Game | null, action: GameAction): Game | null {
  if (action.type === "start") return createGame(action.players, action.holeCount);
  if (!game) return null;

  switch (action.type) {
    case "saveDraft":
      return { ...game, draft: action.draft };
    case "saveHole":
      return saveHole(game, action.index, action.par, action.strokes);
    case "end":
      return endGame(game);
    case "resume":
      return resumeGame(game);
  }
}

const GameContext = createContext<{ game: Game | null; dispatch: Dispatch<GameAction> } | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [game, dispatch] = useReducer(gameReducer, null, () => loadGame());

  useEffect(() => storeGame(game), [game]);

  return <GameContext value={{ game, dispatch }}>{children}</GameContext>;
}

export function useGame() {
  const context = use(GameContext);
  if (!context) throw new Error("useGame must be used inside GameProvider");
  return context;
}
