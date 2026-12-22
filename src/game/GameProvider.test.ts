import { expect, test } from "bun:test";
import type { GameAction } from "@/game/GameProvider";
import { gameReducer } from "@/game/GameProvider";

const start: GameAction = { type: "start", players: [{ name: "Alex", color: "blue" }], holeCount: 2 };
const score = (index: number, strokes: number): GameAction => ({
  type: "saveHole",
  index,
  par: null,
  strokes: { p1: strokes },
});

test("plays, ends and resumes a round", () => {
  let game = gameReducer(null, start);
  game = gameReducer(game, { type: "saveDraft", draft: { par: null, strokes: { p1: 1 } } });
  expect(game?.draft?.strokes).toEqual({ p1: 1 });
  game = gameReducer(game, score(0, 3));
  game = gameReducer(game, { type: "end" });
  expect(game?.status).toBe("finished");
  game = gameReducer(game, { type: "resume" });
  expect(game?.status).toBe("playing");
  game = gameReducer(game, score(1, 2));
  expect(game?.holes.map(({ strokes }) => strokes)).toEqual([{ p1: 3 }, { p1: 2 }]);
});

test("starting replaces the old game", () => {
  const old = gameReducer(gameReducer(null, start), score(0, 3));
  expect(gameReducer(old, start)?.holes[0].strokes).toBeNull();
});

test("actions other than start need a game", () => {
  expect(gameReducer(null, { type: "end" })).toBeNull();
});
