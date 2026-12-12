import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  env: {} as Record<string, string | undefined>,
}));
vi.mock("$env/dynamic/private", () => ({ env: mocks.env }));

import { GET } from "./+server";

const pushEvents = [
  {
    type: "WatchEvent",
    created_at: "2026-12-12T10:00:00Z",
    repo: { name: "x/y" },
    payload: {},
  },
  {
    type: "PushEvent",
    created_at: "2026-12-11T15:00:38Z",
    repo: { name: "DivitMittal/infra-nixCfg" },
    payload: { head: "abc123" },
  },
];
const commit = {
  html_url: "https://github.com/DivitMittal/infra-nixCfg/commit/abc123",
  commit: { message: "feat: add thing\n\nlong body" },
};
const lastfm = {
  recenttracks: {
    track: [
      {
        name: "Teardrop",
        url: "https://www.last.fm/music/Massive+Attack/_/Teardrop",
        artist: { "#text": "Massive Attack" },
        "@attr": { nowplaying: "true" },
      },
    ],
  },
};

const ok = (body: unknown) =>
  new Response(JSON.stringify(body), { status: 200 });
let fetchMock: ReturnType<typeof vi.fn>;

function route(handlers: Record<string, () => Response>) {
  fetchMock.mockImplementation(async (input: string) => {
    const match = Object.keys(handlers).find((key) => input.includes(key));
    if (!match) throw new Error(`unexpected fetch ${input}`);
    return handlers[match]();
  });
}

async function status() {
  const response = await GET({} as Parameters<typeof GET>[0]);
  return { response, body: await response.json() };
}

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  for (const key of Object.keys(mocks.env)) delete mocks.env[key];
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GET /api/status", () => {
  it("returns the latest push commit with first-line message and CDN caching", async () => {
    route({
      "/events/public": () => ok(pushEvents),
      "/commits/abc123": () => ok(commit),
    });
    const { response, body } = await status();

    expect(response.headers.get("Cache-Control")).toContain("s-maxage=300");
    expect(body.commit).toEqual({
      repo: "DivitMittal/infra-nixCfg",
      message: "feat: add thing",
      url: commit.html_url,
      at: "2026-12-11T15:00:38Z",
    });
    expect(body.track).toBeNull();
    // Last.fm is skipped entirely when unconfigured.
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("sends GITHUB_TOKEN when configured", async () => {
    mocks.env.GITHUB_TOKEN = "test-token";
    route({
      "/events/public": () => ok(pushEvents),
      "/commits/": () => ok(commit),
    });
    await status();

    const headers = fetchMock.mock.calls[0][1].headers;
    expect(headers.Authorization).toBe("Bearer test-token");
  });

  it("prefers a newer squash-merged PR over an older push", async () => {
    const merged = {
      type: "PullRequestEvent",
      created_at: "2026-12-12T23:32:08Z",
      repo: { name: "Qezta/divit" },
      payload: {
        action: "merged",
        pull_request: {
          url: "https://api.github.com/repos/Qezta/divit/pulls/35",
        },
      },
    };
    const opened = {
      ...merged,
      created_at: "2026-12-12T23:40:00Z",
      payload: { ...merged.payload, action: "opened" },
    };
    route({
      "/events/public": () => ok([opened, merged, ...pushEvents]),
      "/pulls/35": () => ok({ merge_commit_sha: "e0d8c8b" }),
      "/commits/e0d8c8b": () =>
        ok({
          html_url: "https://github.com/Qezta/divit/commit/e0d8c8b",
          commit: { message: "feat(status): show live last commit (#35)" },
        }),
    });
    const { body } = await status();

    expect(body.commit).toEqual({
      repo: "Qezta/divit",
      message: "feat(status): show live last commit (#35)",
      url: "https://github.com/Qezta/divit/commit/e0d8c8b",
      at: "2026-12-12T23:32:08Z",
    });
  });

  it("skips a merged PR without a merge commit and falls back to the push", async () => {
    const merged = {
      type: "PullRequestEvent",
      created_at: "2026-12-12T23:32:08Z",
      repo: { name: "Qezta/divit" },
      payload: {
        action: "merged",
        pull_request: {
          url: "https://api.github.com/repos/Qezta/divit/pulls/9",
        },
      },
    };
    route({
      "/events/public": () => ok([merged, ...pushEvents]),
      "/pulls/9": () => ok({ merge_commit_sha: null }),
      "/commits/abc123": () => ok(commit),
    });
    const { body } = await status();

    expect(body.commit.repo).toBe("DivitMittal/infra-nixCfg");
  });

  it("returns null commit when there are no recent pushes", async () => {
    route({ "/events/public": () => ok([pushEvents[0]]) });
    const { body } = await status();

    expect(body.commit).toBeNull();
  });

  it("degrades to null when GitHub fails, without leaking errors", async () => {
    route({
      "/events/public": () => new Response("rate limited", { status: 403 }),
    });
    const { response, body } = await status();

    expect(response.status).toBe(200);
    expect(body).toEqual({ commit: null, track: null });
  });

  it("includes the now-playing Last.fm track when configured", async () => {
    mocks.env.LASTFM_API_KEY = "k";
    mocks.env.LASTFM_USER = "divit";
    route({
      "/events/public": () => ok([]),
      "audioscrobbler.com": () => ok(lastfm),
    });
    const { body } = await status();

    expect(body.track).toEqual({
      name: "Teardrop",
      artist: "Massive Attack",
      url: "https://www.last.fm/music/Massive+Attack/_/Teardrop",
      nowPlaying: true,
      at: undefined,
    });
    const lastfmUrl = fetchMock.mock.calls.find(([u]) =>
      u.includes("audioscrobbler"),
    )![0];
    expect(lastfmUrl).toContain("user=divit");
  });

  it("reports the last played time for a finished track", async () => {
    mocks.env.LASTFM_API_KEY = "k";
    mocks.env.LASTFM_USER = "divit";
    const finished = structuredClone(lastfm);
    delete (finished.recenttracks.track[0] as { "@attr"?: unknown })["@attr"];
    (finished.recenttracks.track[0] as { date?: { uts: string } }).date = {
      uts: "1765551600",
    };
    route({
      "/events/public": () => ok([]),
      "audioscrobbler.com": () => ok(finished),
    });
    const { body } = await status();

    expect(body.track.nowPlaying).toBe(false);
    expect(body.track.at).toBe(new Date(1765551600 * 1000).toISOString());
  });
});
