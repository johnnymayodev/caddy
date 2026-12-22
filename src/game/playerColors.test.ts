import { expect, test } from "bun:test";
import { PLAYER_COLORS } from "@/game/playerColors";

const css = await Bun.file(new URL("../index.css", import.meta.url)).text();

test.each([...PLAYER_COLORS])("%s has a color token", (color) => {
  expect(css.match(new RegExp(`--player-${color}:`, "g"))).toHaveLength(1);
});
