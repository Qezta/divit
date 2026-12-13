<script lang="ts">
  import { timeAgo } from "$lib/utils/live-status";
  import { liveStatus } from "$lib/utils/live-status-store";

  // The latest commit is shown inside Live Metrics by LastCommit.
  const track = $derived($liveStatus.status?.track ?? null);
</script>

{#if track}
  <!-- Links point to external Last.fm pages. -->
  <!-- eslint-disable svelte/no-navigation-without-resolve -->
  <section class="live-status" aria-label="Live status">
    <p>
      <span class="label"
        >{#if track.nowPlaying}<span class="dot" aria-hidden="true"
          ></span>listening{:else}last played{/if}</span
      >
      <a href={track.url} target="_blank" rel="noopener noreferrer"
        >{track.name}</a
      >
      <span class="meta"
        >by {track.artist}{#if track.at}
          · {timeAgo(track.at, $liveStatus.now)}{/if}</span
      >
    </p>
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
