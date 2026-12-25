/// <reference types="vite/client" />

type Goal = "photo_selected" | "editor_ready" | "photo_error" | "format_changed" |
  "background_changed" | "crop_adjusted" | "png_download";
type Params = {
  format: string;
  source?: "camera" | "file";
  stage?: "decode" | "alignment" | "background" | "export";
  duration?: "under_3s" | "3_to_10s" | "over_10s";
  background?: boolean;
  auto_fit?: boolean;
  action?: "pan_zoom_rotate" | "auto_fit" | "color" | "removal";
};

type Metrica = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
declare global {
  interface Window { ym?: Metrica }
}

const counter = Number(import.meta.env.VITE_METRIKA_ID);
const key = "photo-doc-analytics";
let enabled = false;

export function setupAnalytics() {
  if (!counter || location.hostname !== "photo.bconf.com") return;
  const panel = document.querySelector<HTMLElement>("#consent")!;
  const settings = document.querySelector<HTMLButtonElement>("#privacy")!;
  settings.hidden = false;
  settings.onclick = () => { panel.hidden = !panel.hidden; };

  function choose(choice: string | null) {
    panel.hidden = choice !== null;
    if (choice === "yes" && !enabled) {
      enabled = true;
      const queue: Metrica = (...args) => { queue.a!.push(args); };
      queue.a = [];
      queue.l = Date.now();
      window.ym ??= queue;
      if (window.ym === queue) {
        const tag = document.createElement("script");
        tag.async = true;
        tag.src = "https://mc.yandex.ru/metrika/tag.js";
        document.head.append(tag);
      }
      window.ym(counter, "init", {
        webvisor: false, clickmap: false, trackLinks: false, accurateTrackBounce: true,
        params: { language: document.documentElement.lang, landing: location.pathname }
      });
    } else if (choice !== "yes" && enabled) {
      enabled = false;
      window.ym?.(counter, "destruct");
    }
  }

  for (const [id, choice] of [["allow", "yes"], ["deny", "no"]]) {
    document.getElementById(id)!.onclick = () => {
      try { localStorage.setItem(key, choice); } catch { /* Session only. */ }
      choose(choice);
    };
  }
  try { choose(localStorage.getItem(key)); } catch { panel.hidden = false; }
}

export function track(goal: Goal, params: Params) {
  if (!enabled) return;
  try {
    window.ym?.(counter, "reachGoal", goal, { ...params, language: document.documentElement.lang });
  } catch { /* Analytics must not interrupt editing. */ }
}
