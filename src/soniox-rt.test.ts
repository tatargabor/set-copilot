/**
 * The reconnect timeline (soniox-rt). Measured on a two-hour call: every reconnect
 * restarted the channel's clock at zero, and a replaced socket kept delivering tokens on
 * its old clock — two streams feeding one channel, and a transcript that could not be put
 * back in order. These pin the three repairs: one live socket, its late tokens dropped, and
 * every token on the client's own timeline.
 */

import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sockets: FakeSocket[] = [];

class FakeSocket extends EventEmitter {
  static OPEN = 1;
  readyState = 0;
  sent: unknown[] = [];
  constructor(public url: string, public opts?: unknown) {
    super();
    sockets.push(this);
  }
  send(data: unknown): void { this.sent.push(data); }
  ping(): void {}
  terminate(): void { this.readyState = 3; }
  close(): void { this.readyState = 3; }
  open(): void { this.readyState = 1; this.emit("open"); }
  tokens(...t: { text: string; start_ms: number }[]): void {
    this.emit("message", JSON.stringify({ tokens: t.map((x) => ({ ...x, is_final: true })) }));
  }
}

vi.mock("ws", () => ({ default: FakeSocket }));

const { SonioxRtClient } = await import("./soniox-rt.js");

beforeEach(() => {
  sockets.length = 0;
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
});
afterEach(() => vi.useRealTimers());

function client() {
  const c = new SonioxRtClient({ apiKey: "k", sampleRate: 16000 }, "mic");
  const got: { text: string; timestampMs: number }[] = [];
  c.on("transcript", (e) => got.push(e));
  c.on("error", () => {});
  return { c, got };
}

describe("the key travels with the connection", () => {
  it("is in the header of every socket, a reconnect included, and never in the start message", () => {
    const c = new SonioxRtClient({ apiKey: "secret\r\n", sampleRate: 16000 }, "mic");
    c.on("error", () => {});
    c.connect();
    sockets[0]!.open();
    sockets[0]!.emit("close", 1006, Buffer.from(""));
    vi.advanceTimersByTime(500);
    sockets[1]!.open();
    expect(sockets).toHaveLength(2);
    for (const s of sockets) {
      expect(s.opts).toEqual({ headers: { Authorization: "Bearer secret" } });
      expect(String(s.sent[0])).not.toMatch(/api_key|secret/);
    }
  });
});

describe("soniox refusals (2026-11-19, balance exhausted)", () => {
  const refusal = (code: number, type: string) =>
    JSON.stringify({ tokens: [], error_code: code, error_type: type, error_message: `${type} message` });

  it("stops on a 402 instead of reconnecting, and names the cause", () => {
    const { c } = client();
    const fatal: Error[] = [];
    c.on("fatal", (e: Error) => fatal.push(e));
    const reconnecting: string[] = [];
    c.on("reconnecting", (_a: number, r: string) => reconnecting.push(r));
    c.connect();
    sockets[0]!.open();
    sockets[0]!.emit("message", refusal(402, "organization_balance_exhausted"));
    sockets[0]!.emit("close", 1000, Buffer.from(""));
    vi.advanceTimersByTime(10_000);
    expect(sockets).toHaveLength(1);
    expect(reconnecting).toEqual([]);
    expect(fatal).toHaveLength(1);
    expect(fatal[0]!.message).toContain("402 organization_balance_exhausted");
  });

  it("keeps reconnecting on a retryable error, with the code on the line", () => {
    const { c } = client();
    const reasons: string[] = [];
    c.on("reconnecting", (_a: number, r: string) => reasons.push(r));
    c.connect();
    sockets[0]!.open();
    sockets[0]!.emit("message", refusal(503, "service_unavailable"));
    sockets[0]!.emit("close", 1000, Buffer.from(""));
    vi.advanceTimersByTime(500);
    expect(sockets).toHaveLength(2);
    expect(reasons[0]).toContain("error=503 service_unavailable");
  });
});

describe("soniox reconnect timeline", () => {
  it("puts a reconnected stream's tokens after the reconnect, not back at zero", () => {
    const { c, got } = client();
    c.connect();
    sockets[0]!.open();
    sockets[0]!.tokens({ text: "before", start_ms: 1_000 });

    vi.advanceTimersByTime(300_000); // five minutes in, the socket drops
    sockets[0]!.emit("close", 1006, Buffer.from(""));
    vi.advanceTimersByTime(500); // backoff → new socket
    sockets[1]!.open();
    sockets[1]!.tokens({ text: "after", start_ms: 200 });

    expect(got.map((e) => e.text)).toEqual(["before", "after"]);
    expect(got[1]!.timestampMs).toBeGreaterThan(300_000);
  });

  it("drops tokens that still arrive on a replaced socket", () => {
    const { c, got } = client();
    c.connect();
    sockets[0]!.open();
    vi.advanceTimersByTime(60_000);
    sockets[0]!.emit("close", 1006, Buffer.from(""));
    vi.advanceTimersByTime(500);
    sockets[1]!.open();
    sockets[0]!.tokens({ text: "stale", start_ms: 59_000 });
    sockets[1]!.tokens({ text: "live", start_ms: 100 });
    expect(got.map((e) => e.text)).toEqual(["live"]);
  });

  it("does not open a second socket when the replaced one closes late", () => {
    const { c } = client();
    c.connect();
    sockets[0]!.open();
    sockets[0]!.emit("close", 1006, Buffer.from(""));
    vi.advanceTimersByTime(500);
    sockets[1]!.open();
    sockets[0]!.emit("close", 1006, Buffer.from("")); // late close of the old socket
    vi.advanceTimersByTime(10_000);
    expect(sockets).toHaveLength(2);
  });

  it("carries the error's code and the socket's age on the reconnecting line (SYS-1311)", () => {
    const { c } = client();
    const drops: string[] = [];
    c.on("reconnecting", (_attempt: number, reason: string) => drops.push(reason));
    c.connect();
    sockets[0]!.open();
    vi.advanceTimersByTime(8_321);
    sockets[0]!.emit("error", Object.assign(new Error("socket hang up"), { code: "ECONNRESET" }));
    sockets[0]!.emit("close", 1006, Buffer.from(""));
    expect(drops[0]).toContain("error=ECONNRESET socket hang up");
    expect(drops[0]).toContain("connected-for=8321ms");
  });

  it("names the storm's own signature: an error with neither code nor message (SYS-1311)", () => {
    const { c } = client();
    const drops: string[] = [];
    c.on("reconnecting", (_attempt: number, reason: string) => drops.push(reason));
    c.connect();
    sockets[0]!.open();
    sockets[0]!.emit("error", new Error(""));
    sockets[0]!.emit("close", 1006, Buffer.from(""));
    expect(drops[0]).toContain("error=<no code, no message>");
  });

  it("ages a socket that never opened by its handshake, and drops with no error at all", () => {
    const { c } = client();
    const drops: string[] = [];
    c.on("reconnecting", (_attempt: number, reason: string) => drops.push(reason));
    c.connect();
    vi.advanceTimersByTime(400); // still CONNECTING when it dies
    sockets[0]!.emit("close", 1006, Buffer.from(""));
    expect(drops[0]).toContain("error=none seen");
    expect(drops[0]).toContain("connected-for=400ms");
  });

  it("does not carry a superseded socket's error onto the replacement's drop", () => {
    const { c } = client();
    const drops: string[] = [];
    c.on("reconnecting", (_attempt: number, reason: string) => drops.push(reason));
    c.connect();
    sockets[0]!.emit("error", Object.assign(new Error("stale"), { code: "ESTALE" }));
    sockets[0]!.emit("close", 1006, Buffer.from(""));
    vi.advanceTimersByTime(500);
    sockets[1]!.open();
    vi.advanceTimersByTime(2_000);
    sockets[1]!.emit("close", 1006, Buffer.from("")); // no error of its own
    expect(drops[0]).toContain("ESTALE");
    expect(drops[1]).toContain("error=none seen");
  });

  it("never stamps a token later than now", () => {
    const { c, got } = client();
    c.connect();
    sockets[0]!.open();
    vi.advanceTimersByTime(5_000);
    sockets[0]!.tokens({ text: "early", start_ms: 9_999_999 });
    expect(got[0]!.timestampMs).toBeLessThanOrEqual(5_000);
  });
});

describe("speaker diarization", () => {
  const run = (speaker: "mic" | "system", diarize: boolean) => {
    const c = new SonioxRtClient({ apiKey: "k", sampleRate: 16000, diarize }, speaker);
    const got: { voice?: number }[] = [];
    c.on("transcript", (e) => got.push(e));
    c.on("error", () => {});
    c.connect();
    return got;
  };
  const say = (socket: number, ...labels: (string | undefined)[]) =>
    sockets[socket]!.emit("message", JSON.stringify({ tokens: labels.map((l) => ({ text: " x", is_final: true, speaker: l })) }));

  it("asks for diarization only when told to, on stt-rt-v6", () => {
    run("system", true);
    run("mic", false);
    sockets[0]!.open();
    sockets[1]!.open();
    const [sys, mic] = sockets.map((s) => JSON.parse(String(s.sent[0])));
    expect(sys).toMatchObject({ model: "stt-rt-v6", enable_speaker_diarization: true });
    expect(mic.enable_speaker_diarization).toBeUndefined();
  });

  it("turns string labels into voice numbers, and a bad label into none", () => {
    for (const [i, speaker] of (["system", "mic"] as const).entries()) {
      const got = run(speaker, true);
      sockets[i]!.open();
      say(i, "1", "2", undefined, "abc");
      expect(got.map((e) => e.voice)).toEqual([1, 2, undefined, undefined]);
    }
  });

  it("never reuses a voice number after a reconnect", () => {
    const got = run("system", true);
    sockets[0]!.open();
    say(0, "1", "2");
    sockets[0]!.emit("close", 1006, Buffer.from(""));
    vi.advanceTimersByTime(500);
    sockets[1]!.open();
    say(1, "1");
    expect(got.map((e) => e.voice)).toEqual([1, 2, 3]);
  });
});
