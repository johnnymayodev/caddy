import { STORAGE_KEY, loadGame, storeGame } from "@/game/storage";
import { createGame, saveHole } from "@/game/game";
import { expect, test } from "bun:test";

function memoryStorage(saved?: string) {
  const items = new Map(saved === undefined ? [] : [[STORAGE_KEY, saved]]);
  const storage = {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
  return () => storage;
}

const blocked = () => {
  throw new Error("storage is blocked");
};

const game = {
  ...saveHole(createGame([{ name: "Alex", color: "blue" }], 9), 0, 3, { p1: 2 }),
  draft: { par: null, strokes: { p1: 4 } },
};

test("a game survives a round trip", () => {
  const storage = memoryStorage();
  storeGame(game, storage);
  expect(loadGame(storage)).toEqual(game);
});

test("saving no game clears the old one", () => {
  const storage = memoryStorage(JSON.stringify(game));
  storeGame(null, storage);
  expect(storage().getItem(STORAGE_KEY)).toBeNull();
  expect(loadGame(storage)).toBeNull();
});

test.each([
  ["broken JSON", '{"players":['],
  ["the wrong type", "[]"],
  ["no players", JSON.stringify({ ...game, players: [] })],
  ["an unknown color", JSON.stringify({ ...game, players: [{ id: "p1", name: "Alex", color: "beige" }] })],
  ["a hole missing a player's score", JSON.stringify({ ...game, holes: [{ par: null, strokes: {} }] })],
  ["an unknown status", JSON.stringify({ ...game, status: "paused" })],
])("%s counts as no game", (_, saved) => {
  expect(loadGame(memoryStorage(saved))).toBeNull();
});

test("blocked storage does not throw", () => {
  expect(loadGame(blocked)).toBeNull();
  expect(() => storeGame(game, blocked)).not.toThrow();
});
