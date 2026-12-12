import { describe, expect, it } from "vitest";

import { safeUrl, timeAgo } from "./live-status";

describe("safeUrl", () => {
  it("accepts https URLs", () => {
    expect(safeUrl("https://github.com/a/b")).toBe("https://github.com/a/b");
  });

  it.each([
    "javascript:alert(1)",
    "http://example.com",
    "not a url",
    42,
    undefined,
  ])("rejects %s", (value) => {
    expect(safeUrl(value)).toBeNull();
  });
});

const now = Date.parse("2026-12-12T12:00:00Z");
const ago = (seconds: number) => new Date(now - seconds * 1000).toISOString();

describe("timeAgo", () => {
  it.each([
    [10, "just now"],
    [60, "1m ago"],
    [59 * 60, "59m ago"],
    [3 * 3600, "3h ago"],
    [2 * 86_400, "2d ago"],
    [9 * 86_400, "1w ago"],
    [45 * 86_400, "1mo ago"],
    [400 * 86_400, "1y ago"],
  ])("%is ago -> %s", (seconds, expected) => {
    expect(timeAgo(ago(seconds), now)).toBe(expected);
  });

  it('clamps future timestamps to "just now"', () => {
    expect(timeAgo(ago(-120), now)).toBe("just now");
  });
});
