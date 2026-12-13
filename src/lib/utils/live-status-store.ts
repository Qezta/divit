import { browser } from "$app/environment";
import { writable } from "svelte/store";
import type { LiveStatus } from "./live-status";

const REFRESH_MS = 5 * 60_000;
const ipfsMirror = import.meta.env.VITE_IPFS_MIRROR === "1";

/** One poll of /api/status, shared by every component that shows it. */
export const liveStatus = writable<{ status: LiveStatus | null; now: number }>(
  { status: null, now: Date.now() },
  (set, update) => {
    // Poll only in the browser; the mirror has no /api/status.
    if (!browser || ipfsMirror) return;

    async function refresh() {
      let status: LiveStatus | null | undefined;
      try {
        const response = await fetch("/api/status");
        if (response.ok) status = await response.json();
      } catch {
        // Status is decorative. Keep whatever we last showed.
      }
      update((current) => ({
        status: status === undefined ? current.status : status,
        now: Date.now(),
      }));
    }

    refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  },
);
