<script lang="ts">
  import { timeAgo } from "$lib/utils/live-status";
  import { liveStatus } from "$lib/utils/live-status-store";

  const commit = $derived($liveStatus.status?.commit ?? null);
</script>

{#if commit}
  <!-- Links point to external GitHub pages. -->
  <!-- eslint-disable svelte/no-navigation-without-resolve -->
  <p class="last-commit">
    <span class="label">last commit</span>
    <a href={commit.url} target="_blank" rel="noopener noreferrer"
      >{commit.message}</a
    >
    <span class="meta"
      >in {commit.repo.split("/")[1]} · {timeAgo(
        commit.at,
        $liveStatus.now,
      )}</span
    >
  </p>
  <!-- eslint-enable svelte/no-navigation-without-resolve -->
{/if}

<style>
  .last-commit {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 0.6rem;
    margin: 0 0 0.75rem;
    min-width: 0;
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
    font-size: 12px;
    line-height: 1.6;
  }

  .label {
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
</style>
