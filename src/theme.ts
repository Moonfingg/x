import { useCallback, useEffect, useMemo, useState } from "react";

export type Mode = "system" | "light" | "dark" | "custom";
export interface Custom {
  hue: number;
  night: boolean;
}

const MODE_KEY = "moonfing.theme";
const CUSTOM_KEY = "moonfing.custom";

const TOKENS = [
  "sky", "sky2", "cloud", "cloud2", "tree", "bush", "field", "field2",
  "orb", "ink", "panel", "line", "stars",
] as const;

function palette({ hue: h, night }: Custom): Record<string, string> {
  const warm = (h + 180) % 360;
  const grass = (h + 110) % 360;
  if (night) {
    return {
      sky: `hsl(${h} 55% 12%)`,
      sky2: `hsl(${h} 48% 25%)`,
      cloud: `hsl(${h} 30% 34%)`,
      cloud2: `hsl(${h} 30% 25%)`,
      tree: `hsl(${h} 45% 25%)`,
      bush: `hsl(${warm} 50% 48%)`,
      field: `hsl(${grass} 20% 22%)`,
      field2: `hsl(${h} 16% 33%)`,
      orb: `hsl(50 55% 90%)`,
      ink: `hsl(${h} 50% 95%)`,
      panel: `hsl(${h} 45% 12% / 0.6)`,
      line: `hsl(0 0% 100% / 0.12)`,
      stars: "1",
    };
  }
  return {
    sky: `hsl(${h} 62% 63%)`,
    sky2: `hsl(${h} 65% 77%)`,
    cloud: `hsl(34 75% 94%)`,
    cloud2: `hsl(34 50% 86%)`,
    tree: `hsl(${h} 58% 56%)`,
    bush: `hsl(${warm} 90% 63%)`,
    field: `hsl(${grass} 32% 59%)`,
    field2: `hsl(34 75% 94%)`,
    orb: `hsl(48 100% 88%)`,
    ink: `hsl(${h} 35% 15%)`,
    panel: `hsl(34 60% 97% / 0.72)`,
    line: `hsl(0 0% 100% / 0.6)`,
    stars: "0",
  };
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useTheme() {
  const [mode, setModeState] = useState<Mode>(() => load<Mode>(MODE_KEY, "system"));
  const [custom, setCustomState] = useState<Custom>(() => load<Custom>(CUSTOM_KEY, { hue: 262, night: false }));
  const [systemDark, setSystemDark] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const resolved: "light" | "dark" = useMemo(() => {
    if (mode === "system") return systemDark ? "dark" : "light";
    if (mode === "custom") return custom.night ? "dark" : "light";
    return mode;
  }, [mode, systemDark, custom.night]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolved;
    if (mode === "custom") {
      const p = palette(custom);
      TOKENS.forEach((t) => root.style.setProperty(`--${t}`, p[t]));
    } else {
      TOKENS.forEach((t) => root.style.removeProperty(`--${t}`));
    }
  }, [mode, custom, resolved]);

  const setMode = useCallback((m: Mode) => {
    setModeState(m);
    localStorage.setItem(MODE_KEY, JSON.stringify(m));
  }, []);
  const setCustom = useCallback((c: Custom) => {
    setCustomState(c);
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(c));
  }, []);

  return { mode, setMode, custom, setCustom, resolved };
}
