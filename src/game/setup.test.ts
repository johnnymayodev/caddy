import { expect, test } from "bun:test";
import { nameErrors, nextColor, pickColor } from "@/game/setup";
import type { PlayerColor } from "@/game/playerColors";

test("at least one name is needed", () => {
  expect(nameErrors(["", "  "])).toEqual(["Type a name", null]);
});

test("blank names are fine next to a real one", () => {
  expect(nameErrors(["", "Alex", "  "])).toEqual([null, null, null]);
});

test("a blank name is an error when someone is meant to be there", () => {
  expect(nameErrors(["Alex", "", ""], [false, true, false])).toEqual([null, "Type a name", null]);
});

test("names must differ by more than case and outer spaces", () => {
  expect(nameErrors(["Alex", "Sam", " alex "])).toEqual([null, null, "Name already used"]);
});

test("a new player gets the first free color", () => {
  expect(nextColor([])).toBe("blue");
  expect(nextColor(["blue", "purple"])).toBe("orange");
});

test("picking a free color changes only that player", () => {
  const players: { color: PlayerColor }[] = [{ color: "blue" }, { color: "orange" }];
  expect(pickColor(players, 0, "teal")).toEqual([{ color: "teal" }, { color: "orange" }]);
});

test("picking a taken color swaps the two players", () => {
  const players: { color: PlayerColor }[] = [{ color: "blue" }, { color: "orange" }, { color: "pink" }];
  expect(pickColor(players, 0, "pink")).toEqual([{ color: "pink" }, { color: "orange" }, { color: "blue" }]);
});
