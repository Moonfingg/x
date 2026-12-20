import { useEffect, useRef, useState } from "react";
import { Monitor, Moon, Palette, Sun } from "lucide-react";
import type { Custom, Mode } from "../theme";

const OPTIONS: { id: Mode; label: string; Icon: typeof Sun }[] = [
  { id: "system", label: "System", Icon: Monitor },
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon },
  { id: "custom", label: "Custom", Icon: Palette },
];

const PRESETS: { name: string; hue: number; night: boolean }[] = [
  { name: "Lavender", hue: 262, night: false },
  { name: "Mint", hue: 160, night: false },
  { name: "Rose", hue: 335, night: false },
  { name: "Amber", hue: 30, night: false },
  { name: "Aurora", hue: 170, night: true },
  { name: "Nebula", hue: 285, night: true },
];

interface Props {
  mode: Mode;
  setMode: (m: Mode) => void;
  custom: Custom;
  setCustom: (c: Custom) => void;
}

export default function ThemeSwitcher({ mode, setMode, custom, setCustom }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const on = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", on);
    return () => document.removeEventListener("mousedown", on);
  }, [open]);

  const pick = (m: Mode) => {
    setMode(m);
    setOpen(m === "custom" ? (mode === "custom" ? !open : true) : false);
  };

  return (
    <div ref={ref} className="relative">
      <div role="radiogroup" aria-label="Theme" className="glass flex items-center gap-0.5 !rounded-full p-1">
        {OPTIONS.map(({ id, label, Icon }) => {
          const active = mode === id;
          return (
            <button
              key={id}
              role="radio"
              aria-checked={active}
              title={id === "system" ? "System default (auto)" : label}
              onClick={() => pick(id)}
              className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-all ${
                active ? "shadow-sm" : "hover-tint muted"
              }`}
              style={active ? { background: "var(--ink)", color: "var(--cloud)" } : undefined}
            >
              <Icon size={16} />
              <span className={active ? "inline" : "hidden"} >{label}</span>
            </button>
          );
        })}
      </div>

      {open && mode === "custom" && (
        <div className="glass pop absolute right-0 top-full z-30 mt-3 w-72 p-4">
          <div className="ink mb-3 text-sm font-semibold">Custom palette</div>

          <div className="mb-4 grid grid-cols-6 gap-2">
            {PRESETS.map((p) => {
              const active = custom.hue === p.hue && custom.night === p.night;
              return (
                <button
                  key={p.name}
                  title={p.name}
                  onClick={() => setCustom({ hue: p.hue, night: p.night })}
                  className="h-8 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    background: `linear-gradient(135deg, hsl(${p.hue} 60% ${p.night ? 18 : 66}%), hsl(${(p.hue + 180) % 360} 85% 62%))`,
                    borderColor: active ? "var(--ink)" : "transparent",
                  }}
                />
              );
            })}
          </div>

          <label className="muted mb-2 block text-xs font-medium uppercase tracking-wider">Hue</label>
          <input
            type="range"
            min={0}
            max={360}
            value={custom.hue}
            onChange={(e) => setCustom({ ...custom, hue: Number(e.target.value) })}
            className="hue w-full"
          />

          <button
            onClick={() => setCustom({ ...custom, night: !custom.night })}
            className="hover-tint hairline mt-4 flex w-full items-center justify-between rounded-xl border px-3 py-2 text-sm"
          >
            <span className="ink flex items-center gap-2">
              {custom.night ? <Moon size={16} /> : <Sun size={16} />}
              {custom.night ? "Night scene" : "Day scene"}
            </span>
            <span
              className="relative h-5 w-9 rounded-full transition-colors"
              style={{ background: custom.night ? "var(--tree)" : "color-mix(in srgb, var(--ink) 20%, transparent)" }}
            >
              <span
                className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all"
                style={{ left: custom.night ? 18 : 2 }}
              />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
