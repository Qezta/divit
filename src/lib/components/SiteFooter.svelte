<footer class="site-footer">
  <nav aria-label="Divit's social profiles">
    <span class="label">Elsewhere</span>
    <a
      rel="me"
      href="https://mastodon.social/@divit"
      aria-label="Divit on Mastodon"
      title="Mastodon"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24"
        ><path
          d="M12 1.5c-4.3 0-8.6.3-9.4 4.3-.4 2.1-.4 5.2.1 7.4.6 3.3 3.4 4.1 6.1 4.4 1.1.1 2.2.1 3.2 0v2.5c-3 .7-5.3.2-7-1.1.3 2.2 2.6 3.5 5.5 3.5 4.4 0 9.8-1.1 10.6-7.9.4-2.7.4-6.5-.1-8.8-.8-4-5-4.3-9.1-4.3ZM6.3 6.3h2.3l.7 1.2 1.2-1.2h3l1.2 1.2.7-1.2h2.3v8.1h-2.4V9.5c0-1-.4-1.3-1-1.3s-1 .4-1 1.3v2.6h-2.4V9.5c0-.9-.4-1.3-1-1.3s-1 .3-1 1.3v4.9H6.3Z"
        /></svg
      >
    </a>
    <a
      rel="me"
      href="https://bsky.app/profile/divitm.bsky.social"
      aria-label="Divit on Bluesky"
      title="Bluesky"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24"
        ><path
          d="M12 10.8C10.9 8.6 7.9 4.5 5.1 2.6 2.4.8 1.4 1.1.8 1.4.1 1.8 0 3.1 0 3.9c0 .8.5 6.5.8 7.4 1 3.2 4.5 4.2 7.6 3.7-5.4.9-6.8 3.8-3.8 6.7 5.6 5.5 7.4-4 7.4-4s1.8 9.5 7.4 4c3-2.9 1.6-5.8-3.8-6.7 3.1.5 6.6-.5 7.6-3.7.3-.9.8-6.6.8-7.4 0-.8-.1-2.1-.8-2.5-.6-.3-1.6-.6-4.3 1.2-2.8 1.9-5.8 6-6.9 8.2Z"
        /></svg
      >
    </a>
  </nav>
  <nav aria-label="Alternate access">
    <span class="label">Alternate access</span>
    <a href="https://divit.qezta.com" aria-label="Divit's portfolio over HTTPS"
      >HTTPS</a
    >
    <a href="ssh://divit@qezta.com" title="ssh divit@qezta.com">SSH</a>
    {#if import.meta.env.VITE_IPFS_MIRROR !== "1"}
      <a href="ipns://divit.qezta.com/" title="Open with an IPFS client">IPFS</a
      >
    {/if}
  </nav>
  {#if import.meta.env.VITE_IPFS_MIRROR === "1"}
    <p>Chat is available on the HTTPS site.</p>
  {:else}
    <p>Also available over Tor.</p>
  {/if}
</footer>

<style>
  .site-footer {
    box-sizing: border-box;
    max-width: 46rem;
    margin: 1.5rem auto 0;
    padding: 0.75rem 0 1rem;
    border-top: 1px solid #444;
  }

  nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 1rem;
  }

  .label,
  a,
  p {
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
    font-size: 12px;
    font-weight: 400;
    line-height: 1.6;
  }

  .label {
    margin-right: auto;
    color: #aaa;
  }

  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: #ddd;
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  a[rel="me"] {
    width: 44px;
    justify-content: center;
  }

  svg {
    width: 20px;
    height: 20px;
    fill: currentColor;
  }

  a:hover {
    color: #ff477f;
  }

  a:focus-visible {
    outline: 2px solid #ff477f;
    outline-offset: 3px;
  }

  p {
    margin: 0.25rem 0 0;
    color: #aaa;
  }

  @media (max-width: 600px) {
    .site-footer {
      margin-inline: 0.75rem;
    }
  }
</style>
