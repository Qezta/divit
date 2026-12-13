import { describe, it, expect, afterEach } from "vitest";
import { render } from "svelte/server";
import Page from "../../routes/+page.svelte";
import { liveStatus } from "$lib/utils/live-status-store";

const commit = {
  repo: "Qezta/divit",
  message: "feat: example commit",
  url: "https://github.com/Qezta/divit/commit/abc123",
  at: new Date().toISOString(),
};

describe("last commit line", () => {
  afterEach(() => liveStatus.set({ status: null, now: Date.now() }));

  it("renders inside Live Metrics, not in the live status strip", () => {
    liveStatus.set({ status: { commit, track: null }, now: Date.now() });
    const { body } = render(Page);

    const metrics = body.indexOf("Live Metrics");
    const line = body.indexOf("last commit");
    expect(metrics).toBeGreaterThan(-1);
    expect(line).toBeGreaterThan(metrics);
    expect(body).toContain("feat: example commit");
    expect(body).toContain("in divit");
    expect(body).not.toContain('aria-label="Live status"');
  });

  it("keeps the listening line in the live status strip", () => {
    liveStatus.set({
      status: {
        commit: null,
        track: {
          name: "Song",
          artist: "Artist",
          url: "https://www.last.fm/x",
          nowPlaying: true,
        },
      },
      now: Date.now(),
    });
    const { body } = render(Page);

    expect(body).toContain('aria-label="Live status"');
    expect(body).toContain("listening");
    expect(body).not.toContain("last commit");
  });
});
