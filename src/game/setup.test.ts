import { expect, test } from "bun:test";
import { nameErrors, nextColor } from "@/game/setup";

test("names must not be blank", () => {
  expect(nameErrors(["Alex", "", "  "])).toEqual([null, "Type a name", "Type a name"]);
});

test("names must differ by more than case and outer spaces", () => {
  expect(nameErrors(["Alex", "Sam", " alex "])).toEqual([null, null, "Name already used"]);
});

test("a new player gets the first free color", () => {
  expect(nextColor([])).toBe("blue");
  expect(nextColor(["blue", "purple"])).toBe("orange");
});
