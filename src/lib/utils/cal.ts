/*
 * Lazy Cal.com embed loader (free tier).
 * The embed script is only fetched on first use, so it costs nothing on page load.
 * Override the booking link with VITE_CALCOM_LINK, e.g. "divitm/30min".
 */
export const CAL_LINK: string = import.meta.env.VITE_CALCOM_LINK || "divitm";
export const CAL_URL = `https://cal.com/${CAL_LINK}`;

const NAMESPACE = "book-call";
const ORIGIN = "https://app.cal.com";
const EMBED_SRC = `${ORIGIN}/embed/embed.js`;
const BRAND = "#ff477f";

const UI_CONFIG = {
  theme: "dark",
  layout: "month_view",
  hideEventTypeDetails: false,
  cssVarsPerTheme: {
    dark: { "cal-brand": BRAND },
    light: { "cal-brand": BRAND },
  },
};

type CalFn = ((...args: unknown[]) => void) & {
  q?: unknown[];
  ns?: Record<string, CalFn>;
};

type CalWindow = Window & { Cal?: CalFn };

let ready: Promise<void> | null = null;

/** Install Cal.com's queueing stub (same behaviour as the official snippet). */
function installStub(w: CalWindow): CalFn {
  if (w.Cal) return w.Cal;
  const queue = (target: CalFn, args: unknown[]) => {
    (target.q ??= []).push(args);
  };
  const cal: CalFn = (...args: unknown[]) => {
    if (args[0] === "init" && typeof args[1] === "string") {
      const nsFn: CalFn = (...a: unknown[]) => queue(nsFn, a);
      cal.ns![args[1]] = nsFn;
      queue(nsFn, args);
      queue(cal, ["initNamespace", args[1]]);
      return;
    }
    queue(cal, args);
  };
  cal.ns = {};
  w.Cal = cal;
  return cal;
}

/** Load the embed script once. Safe to call repeatedly (e.g. on hover to prefetch). */
export function loadCal(): Promise<void> {
  if (ready) return ready;
  ready = new Promise((resolve, reject) => {
    const w = window as CalWindow;
    const cal = installStub(w);
    const script = document.createElement("script");
    script.src = EMBED_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      ready = null;
      reject(new Error("Failed to load Cal.com embed"));
    };
    document.head.appendChild(script);
    cal("init", NAMESPACE, { origin: ORIGIN });
    cal.ns![NAMESPACE]("ui", UI_CONFIG);
  });
  return ready;
}

/** Prefetch without surfacing errors. */
export function prefetchCal(): void {
  loadCal().catch(() => {});
}

/**
 * Open the booking popup. If the embed can't load, falls back to a new tab.
 * Returns true if the popup opened.
 */
export async function openBooking(link: string = CAL_LINK): Promise<boolean> {
  try {
    await loadCal();
    (window as CalWindow).Cal!.ns![NAMESPACE]("modal", {
      calLink: link,
      config: { theme: "dark" },
    });
    return true;
  } catch {
    window.open(`https://cal.com/${link}`, "_blank", "noopener");
    return false;
  }
}
