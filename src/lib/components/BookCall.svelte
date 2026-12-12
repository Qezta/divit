<script lang="ts">
  /*
   * Cal.com popup booking button (free tier).
   * Defaults to cal.com/divitm (event picker). Override with
   * VITE_CALCOM_LINK, e.g. "divitm/30min" to open one event directly.
   * The embed script is loaded only when the visitor first interacts,
   * so it costs nothing on initial page load.
   */
  const calLink: string = import.meta.env.VITE_CALCOM_LINK || "divitm";
  const namespace = "book-call";
  const origin = "https://app.cal.com";
  const embedSrc = `${origin}/embed/embed.js`;

  const uiConfig = {
    theme: "dark",
    layout: "month_view",
    hideEventTypeDetails: false,
    cssVarsPerTheme: {
      dark: { "cal-brand": "#ff477f" },
      light: { "cal-brand": "#ff477f" },
    },
  };

  type CalFn = ((...args: unknown[]) => void) & {
    q?: unknown[];
    ns?: Record<string, CalFn>;
    loaded?: boolean;
  };

  let ready: Promise<void> | null = null;

  function loadCal(): Promise<void> {
    if (ready) return ready;
    ready = new Promise((resolve, reject) => {
      const w = window as unknown as { Cal?: CalFn };
      if (!w.Cal) {
        // Queueing stub, equivalent to Cal.com's official loader snippet.
        const queue = (target: CalFn, args: unknown[]) => {
          (target.q ??= []).push(args);
        };
        const cal: CalFn = (...args: unknown[]) => {
          if (args[0] === "init") {
            const ns = args[1];
            if (typeof ns === "string") {
              const nsFn: CalFn = (...a: unknown[]) => queue(nsFn, a);
              cal.ns![ns] = nsFn;
              queue(nsFn, args);
              queue(cal, ["initNamespace", ns]);
              return;
            }
          }
          queue(cal, args);
        };
        cal.ns = {};
        w.Cal = cal;
      }
      const script = document.createElement("script");
      script.src = embedSrc;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        ready = null;
        reject(new Error("Failed to load Cal.com embed"));
      };
      document.head.appendChild(script);

      w.Cal!("init", namespace, { origin });
      w.Cal!.ns![namespace]("ui", uiConfig);
    });
    return ready;
  }

  let failed = $state(false);

  async function open() {
    try {
      await loadCal();
      const w = window as unknown as { Cal: CalFn };
      w.Cal.ns![namespace]("modal", { calLink, config: { theme: "dark" } });
    } catch {
      failed = true;
    }
  }
</script>

{#if calLink}
  <section class="book-call" aria-label="Book a call">
    {#if failed}
      <a href={`https://cal.com/${calLink}`} target="_blank" rel="noopener"
        >Book a call on Cal.com</a
      >
    {:else}
      <button
        type="button"
        onclick={open}
        onpointerenter={() => loadCal().catch(() => {})}
        onfocus={() => loadCal().catch(() => {})}
      >
        Book a call
      </button>
    {/if}
  </section>
{/if}

<style>
  .book-call {
    box-sizing: border-box;
    max-width: 46rem;
    margin: 1.5rem auto 0;
    display: flex;
    justify-content: flex-start;
  }

  button,
  a {
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
    font-size: 13px;
    line-height: 1.6;
    min-height: 44px;
    padding: 0 1rem;
    display: inline-flex;
    align-items: center;
    color: #ddd;
    background: transparent;
    border: 1px solid #444;
    border-radius: 4px;
    cursor: pointer;
    text-decoration: none;
  }

  button:hover,
  a:hover {
    color: #ff477f;
    border-color: #ff477f;
  }

  button:focus-visible,
  a:focus-visible {
    outline: 2px solid #ff477f;
    outline-offset: 3px;
  }

  @media (max-width: 600px) {
    .book-call {
      margin-inline: 0.75rem;
    }
  }
</style>
