<script>
  import "$lib/styles/portfolio.css";
  import Card from "$lib/components/profile/Card.svelte";
  import BookCall from "$lib/components/BookCall.svelte";
  import SiteFooter from "$lib/components/SiteFooter.svelte";
  import LastCommit from "$lib/components/LastCommit.svelte";
  import LiveStatus from "$lib/components/LiveStatus.svelte";
  import Terminal from "$lib/components/Terminal.svelte";

  const origin = "https://divit.qezta.com";
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${origin}/`,
    url: `${origin}/`,
    mainEntity: {
      "@type": "Person",
      "@id": `${origin}/#person`,
      name: "Divit Mittal",
      url: `${origin}/`,
      image: `${origin}/favicon.png`,
      description:
        "Infrastructure engineer and functional programming enthusiast with a data science background.",
      worksFor: {
        "@type": "Organization",
        "@id": "https://www.qezta.com/#organization",
        name: "Qezta",
        url: "https://www.qezta.com/",
      },
      sameAs: [
        "https://github.com/DivitMittal",
        "https://www.linkedin.com/in/divit-mittal",
        "https://x.com/Divit_Mittal",
        "https://mastodon.social/@divit",
        "https://bsky.app/profile/divitm.bsky.social",
        "https://huggingface.co/divitmittal",
        "https://www.kaggle.com/divitmittal",
      ],
    },
  });
  // Escape "<" so the JSON can't close the script element early.
  const jsonLdTag = `<script type="application/ld+json">${jsonLd.replace(/</g, "\\u003c")}</${"script"}>`;
</script>

<svelte:head>
  <link rel="canonical" href="{origin}/" />
  <meta property="og:url" content="{origin}/" />
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- static JSON-LD built above -->
  {@html jsonLdTag}
</svelte:head>

<main class="portfolio">
  <Card
    sourceRepo="https://github.com/Qezta/divit"
    portraitSrc="./pp_ascii.svg"
  >
    <LastCommit slot="metrics-live" />
  </Card>
</main>
<LiveStatus />
<BookCall />
<SiteFooter />
<Terminal />

<style>
  .portfolio {
    min-width: 0;
    max-width: 100%;
  }

  /* This tile is a captured frame of cursor_trail_fragment.glsl's grain,
     used only when a WebGL context cannot be created. */
  :global(body.portfolio-static::before) {
    content: "";
    position: fixed;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: #000 var(--shader-grain) repeat;
    background-size: 256px 256px;
  }

  @media (max-width: 768px) {
    :global(body) {
      background-color: var(--bg-color);
      padding: max(1rem, env(safe-area-inset-top))
        max(0.75rem, env(safe-area-inset-right))
        calc(6rem + env(safe-area-inset-bottom))
        max(0.75rem, env(safe-area-inset-left));
    }

    :global(body > div) {
      width: 100%;
      min-width: 0;
    }

    .portfolio :global(#card) {
      width: 100%;
      padding: 1.25rem;
      border: 1px solid #3a3a3a;
      border-radius: 0;
      background: rgb(13 13 13 / 88%);
      box-shadow: none;
    }

    .portfolio :global(h1) {
      font-size: clamp(1.5rem, 6vw, 2rem);
      letter-spacing: 0.08em;
      margin-block: 0.5rem;
    }

    .portfolio :global(#molecules) {
      gap: 1.5rem;
    }

    .portfolio :global(section) {
      overflow-wrap: anywhere;
    }

    .portfolio :global(section a),
    .portfolio :global(.category-button) {
      min-height: 44px;
      box-sizing: border-box;
    }

    .portfolio :global(.social a) {
      display: inline-flex;
      align-items: center;
    }

    .portfolio :global(.social) {
      padding-block: 0;
    }

    .portfolio :global(section ul) {
      gap: 0.2rem;
    }

    .portfolio :global(.stats-grid) {
      grid-template-columns: repeat(auto-fit, minmax(5rem, 1fr));
    }

    .portfolio :global(.stat-label) {
      font-size: 0.65rem;
      color: #aaa;
    }
  }

  @media (pointer: coarse) {
    :global(.touch-cursor) {
      display: none !important;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :global(.pointer),
    :global(.touch-cursor) {
      display: none !important;
    }

    .portfolio :global(*),
    .portfolio :global(*::before),
    .portfolio :global(*::after) {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
  }
</style>
