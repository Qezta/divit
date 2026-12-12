import { json } from "@sveltejs/kit";
import { env } from "$env/dynamic/private";
import {
  safeUrl,
  type CommitStatus,
  type LiveStatus,
  type TrackStatus,
} from "$lib/utils/live-status";
import type { RequestHandler } from "./$types";

/*
 * Live status for the homepage: latest public GitHub commit and,
 * if LASTFM_API_KEY + LASTFM_USER are set, the current/last scrobbled track.
 * Responses are CDN-cached so upstream APIs see a handful of requests per hour.
 */

const GITHUB_USER = "DivitMittal";
const TIMEOUT_MS = 5_000;
const CACHE_HEADER =
  "public, max-age=60, s-maxage=300, stale-while-revalidate=600";

async function getJson(
  url: string,
  headers: Record<string, string> = {},
): Promise<unknown> {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok)
    throw new Error(`${response.status} from ${new URL(url).host}`);
  return response.json();
}

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "divit.qezta.com",
  };
  if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  return headers;
}

interface ActivityEvent {
  type: string;
  created_at: string;
  repo: { name: string };
  payload: {
    head?: string;
    action?: string;
    pull_request?: { url?: string };
  };
}

/** Pushes and merged PRs both land commits. Squash merges only appear as the latter. */
async function commitSha(
  event: ActivityEvent,
  headers: Record<string, string>,
): Promise<string | null> {
  if (event.type === "PushEvent") return event.payload.head ?? null;
  const prUrl = event.payload.pull_request?.url;
  if (
    event.type !== "PullRequestEvent" ||
    event.payload.action !== "merged" ||
    !prUrl?.startsWith("https://api.github.com/")
  )
    return null;
  const pr = (await getJson(prUrl, headers)) as {
    merge_commit_sha?: string | null;
  };
  return pr.merge_commit_sha ?? null;
}

async function latestCommit(): Promise<CommitStatus | null> {
  const headers = githubHeaders();
  const events = (await getJson(
    `https://api.github.com/users/${GITHUB_USER}/events/public?per_page=100`,
    headers,
  )) as ActivityEvent[];
  const candidates = events.filter(
    (event) =>
      (event.type === "PushEvent" && event.payload.head) ||
      (event.type === "PullRequestEvent" && event.payload.action === "merged"),
  );
  let push: ActivityEvent | undefined;
  let sha: string | null = null;
  for (const event of candidates.slice(0, 3)) {
    sha = await commitSha(event, headers);
    if (sha) {
      push = event;
      break;
    }
  }
  if (!push || !sha) return null;

  // Events no longer embed commit messages, so look up the commit.
  const commit = (await getJson(
    `https://api.github.com/repos/${push.repo.name}/commits/${sha}`,
    headers,
  )) as { html_url: string; commit: { message: string } };
  const url = safeUrl(commit.html_url);
  if (!url) return null;

  return {
    repo: push.repo.name,
    message: commit.commit.message.split("\n")[0].slice(0, 120),
    url,
    at: push.created_at,
  };
}

interface LastFmTrack {
  name: string;
  url: string;
  artist: { "#text": string };
  "@attr"?: { nowplaying?: string };
  date?: { uts: string };
}

async function latestTrack(): Promise<TrackStatus | null> {
  if (!env.LASTFM_API_KEY || !env.LASTFM_USER) return null;
  const url = new URL("https://ws.audioscrobbler.com/2.0/");
  url.search = new URLSearchParams({
    method: "user.getrecenttracks",
    user: env.LASTFM_USER,
    api_key: env.LASTFM_API_KEY,
    format: "json",
    limit: "1",
  }).toString();
  const data = (await getJson(url.toString())) as {
    recenttracks?: { track?: LastFmTrack[] };
  };
  const track = data.recenttracks?.track?.[0];
  if (!track) return null;
  const trackUrl = safeUrl(track.url);
  if (!trackUrl) return null;
  const nowPlaying = track["@attr"]?.nowplaying === "true";
  return {
    name: track.name,
    artist: track.artist["#text"],
    url: trackUrl,
    nowPlaying,
    at:
      !nowPlaying && track.date
        ? new Date(Number(track.date.uts) * 1000).toISOString()
        : undefined,
  };
}

async function settle<T>(
  task: Promise<T | null>,
  label: string,
): Promise<T | null> {
  try {
    return await task;
  } catch (error) {
    console.warn(
      `status: ${label} unavailable:`,
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}

export const GET: RequestHandler = async () => {
  const [commit, track] = await Promise.all([
    settle(latestCommit(), "github"),
    settle(latestTrack(), "lastfm"),
  ]);
  const body: LiveStatus = { commit, track };
  return json(body, { headers: { "Cache-Control": CACHE_HEADER } });
};
