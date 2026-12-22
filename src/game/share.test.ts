import { describe, expect, test } from "bun:test";
import { shareOrCopy } from "@/game/share";

function fakeTarget({ shareError, copyError }: { shareError?: Error; copyError?: Error } = {}) {
  const calls: string[] = [];
  return {
    calls,
    share: (data?: ShareData) => {
      calls.push(`share ${data?.text}`);
      return shareError ? Promise.reject(shareError) : Promise.resolve();
    },
    clipboard: {
      writeText: (text: string) => {
        calls.push(`copy ${text}`);
        return copyError ? Promise.reject(copyError) : Promise.resolve();
      },
    },
  };
}

describe("shareOrCopy", () => {
  test("uses the share menu and leaves the clipboard alone", async () => {
    const target = fakeTarget();
    expect(await shareOrCopy("hi", target)).toBe("shared");
    expect(target.calls).toEqual(["share hi"]);
  });

  test("closing the share menu does not copy", async () => {
    const target = fakeTarget({ shareError: new DOMException("closed", "AbortError") });
    expect(await shareOrCopy("hi", target)).toBe("cancelled");
    expect(target.calls).toEqual(["share hi"]);
  });

  test("copies when there is no share menu", async () => {
    const { clipboard, calls } = fakeTarget();
    expect(await shareOrCopy("hi", { clipboard })).toBe("copied");
    expect(calls).toEqual(["copy hi"]);
  });

  test("copies when the share menu is blocked", async () => {
    const target = fakeTarget({ shareError: new DOMException("blocked", "NotAllowedError") });
    expect(await shareOrCopy("hi", target)).toBe("copied");
    expect(target.calls).toEqual(["share hi", "copy hi"]);
  });

  test("fails when copying is blocked or missing", async () => {
    const { clipboard } = fakeTarget({ copyError: new Error("blocked") });
    expect(await shareOrCopy("hi", { clipboard })).toBe("failed");
    expect(await shareOrCopy("hi", {})).toBe("failed");
  });
});
