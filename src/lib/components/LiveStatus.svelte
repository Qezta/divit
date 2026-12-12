<script lang="ts">
  import { onMount } from "svelte";
  import { timeAgo, type LiveStatus } from "$lib/utils/live-status";

  const ipfsMirror = import.meta.env.VITE_IPFS_MIRROR === "1";
  const REFRESH_MS = 5 * 60_000;

  let status = $state<LiveStatus | null>(null);
  let now = $state(Date.now());

  async function refresh() {
    try {
      const response = await fetch("/api/status");
      if (response.ok) status = await response.json();
    } catch {
      // Status is decorative. Keep whatever we last showed.
    }
    now = Date.now();
  }

  onMount(() => {
    if (ipfsMirror) return;
    refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  });
</script>

{#if status && (status.commit || status.track)}
  <!-- Links point to external GitHub and Last.fm pages. -->
  <!-- eslint-disable svelte/no-navigation-without-resolve -->
  <section class="live-status" aria-label="Live status">
    {#if status.commit}
      <p>
        <span class="label">last commit</span>
        <a href={status.commit.url} target="_blank" rel="noopener noreferrer"
          >{status.commit.message}</a
        >
        <span class="meta"
          >in {status.commit.repo.split("/")[1]} · {timeAgo(
            status.commit.at,
            now,
          )}</span
        >
      </p>
    {/if}
    {#if status.track}
      <p>
        <span class="label"
          >{#if status.track.nowPlaying}<span class="dot" aria-hidden="true"
            ></span>listening{:else}last played{/if}</span
        >
        <a href={status.track.url} target="_blank" rel="noopener noreferrer"
          >{status.track.name}</a
        >
        <span class="meta"
          >by {status.track.artist}{#if status.track.at}
            · {timeAgo(status.track.at, now)}{/if}</span
        >
      </p>
    {/if}
  </section>
  <!-- eslint-enable svelte/no-navigation-without-resolve -->
{/if}

<style>
  .live-status {
    box-sizing: border-box;
    max-width: 46rem;
    margin: 1.5rem auto 0;
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
    font-size: 12px;
    line-height: 1.6;
  }

  p {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 0.6rem;
    margin: 0.25rem 0;
    min-width: 0;
  }

  .label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 7.5rem;
    color: #aaa;
  }

  a {
    color: #ddd;
    text-decoration: underline;
    text-underline-offset: 3px;
    overflow-wrap: anywhere;
  }

  a:hover {
    color: #ff477f;
  }

  a:focus-visible {
    outline: 2px solid #ff477f;
    outline-offset: 3px;
  }

  .meta {
    color: #888;
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #ff477f;
    animation: pulse 1.6s ease-in-out infinite;
  }

  @keyframes pulse {
    50% {
      opacity: 0.3;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .dot {
      animation: none;
    }
  }

  @media (max-width: 600px) {
    .live-status {
      margin-inline: 0.75rem;
    }
  }
</style>
