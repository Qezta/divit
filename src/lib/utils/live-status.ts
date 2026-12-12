export interface CommitStatus {
  repo: string;
  message: string;
  url: string;
  at: string;
}

export interface TrackStatus {
  name: string;
  artist: string;
  url: string;
  nowPlaying: boolean;
  at?: string;
}

export interface LiveStatus {
  commit: CommitStatus | null;
  track: TrackStatus | null;
}

const UNITS: [number, string][] = [
  [86_400 * 365, "y"],
  [86_400 * 30, "mo"],
  [86_400 * 7, "w"],
  [86_400, "d"],
  [3_600, "h"],
  [60, "m"],
];

/** Only allow https links from upstream APIs. Anything else becomes null. */
export function safeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    return new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

/** Compact relative time, e.g. "3h ago". */
export function timeAgo(iso: string, from: number = Date.now()): string {
  const seconds = Math.max(0, Math.round((from - Date.parse(iso)) / 1000));
  for (const [size, label] of UNITS) {
    if (seconds >= size) return `${Math.floor(seconds / size)}${label} ago`;
  }
  return "just now";
}
