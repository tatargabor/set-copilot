## Context

The macOS notifier takes a script. A string literal there has two special characters: the quote
and the backslash.

## Goals / Non-Goals

**Goals:** any title and body arrive as text.
**Non-Goals:** another notifier; changing the notification's look.

## Decisions

- **Escape the backslash first, then the quote.** The other order escapes its own escapes.
- **The escaping is its own pure function**, so it is unit-tested on every platform.

- **On Linux an end-of-options mark precedes the title**, so neither text can be an option.

## Risks / Trade-offs

- [A line break inside the text] → allowed in such a literal; it stays a line break.
