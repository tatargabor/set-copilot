import { describe, expect, it } from "vitest";
import { appleScriptString } from "./applescript.js";

/** Read a literal the way AppleScript does: null when the string ends before the literal does. */
function read(literal: string): string | null {
  const m = /^"((?:[^"\\]|\\["\\])*)"$/s.exec(literal);
  return m ? m[1]!.replace(/\\(["\\])/g, "$1") : null;
}

describe("appleScriptString", () => {
  it.each([
    ["plain", "Alert"],
    ["a quote", 'He said "no"'],
    ["a backslash", "C:\\temp"],
    ["a backslash before a quote", 'a\\" b'],
    ["a trailing backslash", "end\\"],
    ["a line break and accents", "első\nmásodik"],
  ])("keeps %s as text", (_name, text) => {
    expect(read(appleScriptString(text))).toBe(text);
  });
});
