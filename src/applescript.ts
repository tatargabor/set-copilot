/**
 * A text as an AppleScript string literal. The backslash is escaped before the quote: the other
 * order would escape the escapes, and the text could end the string.
 */
export function appleScriptString(s: string): string {
  return `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}
