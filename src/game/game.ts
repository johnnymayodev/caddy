import type { Draft, Game, Hole, Player, Standing, Strokes } from "@/game/types";

export const MAX_STROKES = 99;
export const MAX_PAR = 9;

type ScoredHole = Hole & { strokes: Strokes };

const isScored = (hole: Hole): hole is ScoredHole => hole.strokes !== null;

export function createGame(players: Omit<Player, "id">[], holeCount: number): Game {
  return {
    players: players.map((player, index) => ({ ...player, id: `p${index + 1}` })),
    holes: Array.from({ length: holeCount }, () => ({ par: null, strokes: null })),
    draft: null,
    status: "playing",
  };
}

/** Index of the first unplayed hole, or null when every hole is scored. */
export function currentHoleIndex(game: Game): number | null {
  const index = game.holes.findIndex((hole) => !isScored(hole));
  return index === -1 ? null : index;
}

/** Whether starting a new game would lose a round that can still be played or resumed. */
export function isUnfinished(game: Game): boolean {
  return game.status === "playing" || currentHoleIndex(game) !== null;
}

export function scoredHoleCount(game: Game): number {
  return game.holes.filter(isScored).length;
}

/** Whether the current hole has scores that are not saved yet. */
export function hasDraftStrokes(game: Game): boolean {
  return game.draft !== null && Object.keys(game.draft.strokes).length > 0;
}

/** The draft's strokes once every player has a score, otherwise null. */
export function completeStrokes(players: Player[], draft: Draft): Strokes | null {
  const strokes: Strokes = {};
  for (const { id } of players) {
    const count = draft.strokes[id];
    if (count === undefined) return null;
    strokes[id] = count;
  }
  return strokes;
}

/** Scores the current hole or edits an earlier one. Future holes can't be scored. */
export function saveHole(game: Game, index: number, par: number | null, strokes: Strokes): Game {
  const current = currentHoleIndex(game);
  if (index < 0 || index >= game.holes.length || (current !== null && index > current)) return game;

  return {
    ...game,
    holes: game.holes.map((hole, i) => (i === index ? { par, strokes } : hole)),
    draft: index === current ? null : game.draft,
  };
}

/** Finishes the round, or returns null to discard a game with nothing scored. */
export function endGame(game: Game): Game | null {
  return scoredHoleCount(game) === 0 ? null : { ...game, status: "finished" };
}

/** Reopens a round that was ended early. */
export function resumeGame(game: Game): Game {
  return currentHoleIndex(game) === null ? game : { ...game, status: "playing" };
}

export function playerTotal(game: Game, playerId: Player["id"]): number {
  return game.holes.filter(isScored).reduce((sum, hole) => sum + hole.strokes[playerId], 0);
}

/** Strokes over or under par. Null unless every scored hole has a par, since a partial score would mislead. */
export function playerVsPar(game: Game, playerId: Player["id"]): number | null {
  let vsPar: number | null = null;
  for (const hole of game.holes.filter(isScored)) {
    if (hole.par === null) return null;
    vsPar = (vsPar ?? 0) + hole.strokes[playerId] - hole.par;
  }
  return vsPar;
}

/**
 * Index of the first scored hole whose missing par hides the score against par. Null when most scored holes have no
 * par either, since then nobody is keeping track of it.
 */
export function missingParIndex(game: Game): number | null {
  const scored = game.holes.filter(isScored);
  const withPar = scored.filter(({ par }) => par !== null).length;
  if (withPar === scored.length || withPar * 2 < scored.length) return null;
  return game.holes.findIndex((hole) => isScored(hole) && hole.par === null);
}

/** Ids of the players with the fewest strokes on a hole, including ties. */
export function holeWinnerIds(hole: Hole): Player["id"][] {
  if (!isScored(hole)) return [];
  const best = Math.min(...Object.values(hole.strokes));
  return Object.keys(hole.strokes).filter((id) => hole.strokes[id] === best);
}

/** Players from first to last. Ties share a place and the next place is skipped. */
export function standings(game: Game): Standing[] {
  const totals = game.players.map((player) => playerTotal(game, player.id));
  return game.players
    .map((player, index) => ({
      player,
      place: 1 + totals.filter((total) => total < totals[index]).length,
      total: totals[index],
      vsPar: playerVsPar(game, player.id),
    }))
    .sort((a, b) => a.place - b.place);
}

/** Doesn't name a winner while the round can still be resumed. */
export function resultHeadline(game: Game): string {
  const unfinished = currentHoleIndex(game) !== null;
  if (game.players.length === 1) return unfinished ? "Nice playing!" : "Round complete!";
  const winners = standings(game).filter(({ place }) => place === 1);
  if (winners.length > 1) return unfinished ? "It's tied so far!" : "It's a tie!";
  return `${winners[0].player.name} ${unfinished ? "is ahead" : "wins"}!`;
}

/** "18 holes", or "After 7 of 18 holes" when the round ended early. */
export function holesPlayedLabel(game: Game): string {
  const scored = scoredHoleCount(game);
  const count = game.holes.length;
  const holes = count === 1 ? "hole" : "holes";
  return scored === count ? `${count} ${holes}` : `After ${scored} of ${count} ${holes}`;
}

export function formatPlace(place: number): string {
  const suffixes: Partial<Record<number, string>> = { 1: "st", 2: "nd", 3: "rd" };
  return `${place}${suffixes[place] ?? "th"}`;
}

/** "+2", "-1", or "Even". */
export function formatVsPar(vsPar: number): string {
  if (vsPar === 0) return "Even";
  return vsPar > 0 ? `+${vsPar}` : `${vsPar}`;
}

export function shareText(game: Game): string {
  const lines = standings(game).map(({ player, place, total, vsPar }) => {
    const score = vsPar === null ? `${total}` : `${total} (${formatVsPar(vsPar)})`;
    return game.players.length === 1 ? `${player.name}: ${score}` : `${formatPlace(place)} ${player.name}: ${score}`;
  });
  return [resultHeadline(game), holesPlayedLabel(game), "", ...lines].join("\n");
}
