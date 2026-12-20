import { useEffect, useState } from "react";
import { Globe, ShieldCheck, Wifi, WifiOff } from "lucide-react";
import type { Mode } from "../theme";

export default function StatusBar({ mode, resolved }: { mode: Mode; resolved: string }) {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const themeLabel = mode === "system" ? `System · ${resolved}` : mode;

  return (
    <footer
      className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-3 text-xs font-medium"
      style={{ background: "color-mix(in srgb, var(--field) 80%, black 8%)", color: "var(--cloud)" }}
    >
      <div className="flex items-center gap-5">
        <span className="flex items-center gap-1.5">
          {online ? <Wifi size={14} /> : <WifiOff size={14} />}
          {online ? "Online" : "Offline"}
        </span>
        <span className="hidden items-center gap-1.5 sm:flex">
          <ShieldCheck size={14} /> Protection on
        </span>
        <span className="hidden items-center gap-1.5 md:flex">
          <Globe size={14} /> {tz}
        </span>
      </div>
      <div className="flex items-center gap-5 opacity-90">
        <span className="capitalize">Theme: {themeLabel}</span>
        <span>©2026 Moonfing</span>
      </div>
    </footer>
  );
}
