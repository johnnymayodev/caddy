import {
  completeStrokes,
  createGame,
  currentHoleIndex,
  endGame,
  holeWinnerIds,
  playerTotal,
  playerVsPar,
  resultHeadline,
  resumeGame,
  saveHole,
  shareText,
  standings,
} from "@/game/game";
import { describe, expect, test } from "bun:test";
import type { Game } from "@/game/types";
import { PLAYER_COLORS } from "@/game/playerColors";

const newGame = (names: string[], holeCount: number) =>
  createGame(
    names.map((name, index) => ({ name, color: PLAYER_COLORS[index] })),
    holeCount,
  );

/** Scores holes in order. Each row is one hole, with strokes in player order. */
const play = (game: Game, rows: number[][], pars: (number | null)[] = []) =>
  rows.reduce(
    (next, row, index) =>
      saveHole(next, index, pars[index] ?? null, Object.fromEntries(next.players.map(({ id }, i) => [id, row[i]]))),
    game,
  );

const places = (game: Game) => standings(game).map(({ player, place }) => [player.name, place]);

describe("scoring", () => {
  test("a new game has unplayed holes and distinct player ids", () => {
    const game = newGame(["Alex", "Sam"], 9);
    expect(game.holes).toHaveLength(9);
    expect(currentHoleIndex(game)).toBe(0);
    expect(new Set(game.players.map(({ id }) => id)).size).toBe(2);
  });

  test("saving the current hole moves on and clears the draft", () => {
    const game = { ...newGame(["Alex"], 2), draft: { par: 3, strokes: { p1: 2 } } };
    const next = saveHole(game, 0, 3, { p1: 2 });
    expect(currentHoleIndex(next)).toBe(1);
    expect(next.draft).toBeNull();
  });

  test("editing a scored hole changes the total and keeps the current hole's draft", () => {
    const draft = { par: null, strokes: { p1: 4 } };
    const game = { ...play(newGame(["Alex"], 3), [[2], [3]]), draft };
    const next = saveHole(game, 0, null, { p1: 5 });
    expect(playerTotal(next, "p1")).toBe(8);
    expect(currentHoleIndex(next)).toBe(2);
    expect(next.draft).toEqual(draft);
  });

  test("holes that are not reachable yet can't be scored", () => {
    const game = newGame(["Alex"], 3);
    expect(saveHole(game, 1, null, { p1: 2 })).toBe(game);
    const full = play(game, [[1], [1], [1]]);
    expect(currentHoleIndex(full)).toBeNull();
    expect(saveHole(full, 3, null, { p1: 2 })).toBe(full);
  });

  test("a draft is complete only when every player has a score", () => {
    const { players } = newGame(["Alex", "Sam"], 1);
    expect(completeStrokes(players, { par: null, strokes: { p1: 2 } })).toBeNull();
    expect(completeStrokes(players, { par: null, strokes: { p1: 2, p2: 3 } })).toEqual({ p1: 2, p2: 3 });
  });

  test("the lowest score wins a hole, including ties", () => {
    const game = play(newGame(["Alex", "Sam", "Jo"], 2), [[2, 3, 2]]);
    expect(holeWinnerIds(game.holes[0])).toEqual(["p1", "p3"]);
    expect(holeWinnerIds(game.holes[1])).toEqual([]);
  });

  test("vs par counts only scored holes that have a par", () => {
    const game = play(
      newGame(["Alex", "Sam"], 4),
      [
        [4, 2],
        [6, 6],
        [3, 3],
      ],
      [3, null, 3],
    );
    expect(playerVsPar(game, "p1")).toBe(1);
    expect(playerVsPar(game, "p2")).toBe(-1);
    expect(playerVsPar(play(newGame(["Alex"], 1), [[3]]), "p1")).toBeNull();
  });
});

describe("ending and resuming", () => {
  test("ending with nothing scored discards the game", () => {
    expect(endGame(newGame(["Alex"], 9))).toBeNull();
  });

  test("a round ended early can be resumed where it stopped", () => {
    const ended = endGame(play(newGame(["Alex"], 9), [[2], [3]]));
    expect(ended?.status).toBe("finished");
    const resumed = resumeGame(ended!);
    expect(resumed.status).toBe("playing");
    expect(currentHoleIndex(resumed)).toBe(2);
  });

  test("a complete round stays finished", () => {
    const ended = endGame(play(newGame(["Alex"], 1), [[2]]))!;
    expect(resumeGame(ended).status).toBe("finished");
  });
});

describe("results", () => {
  test("a tie for first skips second place", () => {
    const game = play(newGame(["Jo", "Alex", "Sam"], 1), [[5, 2, 2]]);
    expect(places(game)).toEqual([
      ["Alex", 1],
      ["Sam", 1],
      ["Jo", 3],
    ]);
    expect(resultHeadline(game)).toBe("It's a tie!");
  });

  test("a tie for second still has one winner", () => {
    const game = play(newGame(["Alex", "Sam", "Jo", "Max"], 1), [[3, 2, 3, 4]]);
    expect(places(game)).toEqual([
      ["Sam", 1],
      ["Alex", 2],
      ["Jo", 2],
      ["Max", 4],
    ]);
    expect(resultHeadline(game)).toBe("Sam wins!");
  });

  test("share text for a round ended early with some pars", () => {
    const game = play(
      newGame(["Alex", "Sam", "Jo"], 18),
      [
        [4, 2, 3],
        [3, 3, 3],
      ],
      [3],
    );
    expect(shareText(game)).toBe("Sam wins!\nAfter 2 of 18 holes\n\n1st Sam: 5 (-1)\n2nd Jo: 6 (E)\n3rd Alex: 7 (+1)");
  });

  test("share text for a full solo round without pars", () => {
    expect(shareText(play(newGame(["Alex"], 2), [[2], [3]]))).toBe("Round complete!\n2 holes\n\nAlex: 5");
  });
});
