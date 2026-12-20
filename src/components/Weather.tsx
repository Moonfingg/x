import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check, ChevronUp, Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun,
  Droplets, MapPin, Moon, Snowflake, Sun, Wind, WifiOff,
} from "lucide-react";
import { CITIES } from "../data/cities";

interface Wx {
  temp: number;
  feels: number;
  hum: number;
  wind: number;
  code: number;
  isDay: boolean;
  daily: { date: string; max: number; min: number; code: number }[];
}

function describe(code: number): { label: string; Icon: typeof Sun } {
  if (code === 0) return { label: "Clear sky", Icon: Sun };
  if (code <= 2) return { label: "Partly cloudy", Icon: CloudSun };
  if (code === 3) return { label: "Overcast", Icon: Cloud };
  if (code === 45 || code === 48) return { label: "Foggy", Icon: CloudFog };
  if (code >= 51 && code <= 57) return { label: "Drizzle", Icon: CloudDrizzle };
  if (code >= 61 && code <= 67) return { label: "Rain", Icon: CloudRain };
  if (code >= 71 && code <= 77) return { label: "Snow", Icon: Snowflake };
  if (code >= 80 && code <= 82) return { label: "Showers", Icon: CloudRain };
  if (code === 85 || code === 86) return { label: "Snow showers", Icon: Snowflake };
  if (code >= 95) return { label: "Thunderstorm", Icon: CloudLightning };
  return { label: "Cloudy", Icon: Cloud };
}

export default function Weather() {
  const [cityId, setCityId] = useState(() => localStorage.getItem("moonfing.city") || "almaty");
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("");
  const [wx, setWx] = useState<Wx | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const cache = useRef(new Map<string, Wx>());
  const ref = useRef<HTMLDivElement>(null);

  const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0];

  useEffect(() => {
    const cached = cache.current.get(city.id);
    if (cached) {
      setWx(cached);
      setState("ok");
      return;
    }
    const ctrl = new AbortController();
    setState("loading");
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4&wind_speed_unit=ms`;
    fetch(url, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("bad response"))))
      .then((j) => {
        const data: Wx = {
          temp: j.current.temperature_2m,
          feels: j.current.apparent_temperature,
          hum: j.current.relative_humidity_2m,
          wind: j.current.wind_speed_10m,
          code: j.current.weather_code,
          isDay: j.current.is_day === 1,
          daily: j.daily.time.map((d: string, i: number) => ({
            date: d,
            max: j.daily.temperature_2m_max[i],
            min: j.daily.temperature_2m_min[i],
            code: j.daily.weather_code[i],
          })),
        };
        cache.current.set(city.id, data);
        setWx(data);
        setState("ok");
      })
      .catch((e) => {
        if (e.name !== "AbortError") setState("error");
      });
    return () => ctrl.abort();
  }, [city]);

  useEffect(() => {
    if (!open) return;
    const on = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", on);
    return () => document.removeEventListener("mousedown", on);
  }, [open]);

  const list = useMemo(
    () => CITIES.filter((c) => c.name.toLowerCase().includes(filter.trim().toLowerCase())),
    [filter],
  );

  const choose = (id: string) => {
    setCityId(id);
    localStorage.setItem("moonfing.city", id);
    setOpen(false);
    setFilter("");
  };

  const cur = wx ? describe(wx.code) : null;
  const CurIcon = cur ? (wx!.code === 0 && !wx!.isDay ? Moon : cur.Icon) : Cloud;
  const round = (n: number) => Math.round(n);
  const sign = (n: number) => (round(n) > 0 ? `+${round(n)}` : `${round(n)}`);

  return (
    <div className="glass fade-up relative flex flex-col p-5" style={{ animationDelay: "0.1s" }}>
      <div className="flex items-center justify-between" ref={ref}>
        <div className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            className="hover-tint ink -ml-2 flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-semibold"
            aria-haspopup="listbox"
            aria-expanded={open}
          >
            <MapPin size={15} />
            {city.name}
            <ChevronUp size={14} className={`transition-transform ${open ? "" : "rotate-180"}`} />
          </button>

          {open && (
            <div className="glass pop absolute bottom-full left-0 z-30 mb-2 w-64 p-2 !rounded-2xl" style={{ background: "color-mix(in srgb, var(--panel) 92%, var(--cloud))" }}>
              <input
                autoFocus
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search Kazakhstan cities"
                className="tint ink mb-1.5 w-full rounded-xl px-3 py-2 text-sm outline-none placeholder:text-[color:color-mix(in_srgb,var(--ink)_45%,transparent)]"
              />
              <ul role="listbox" className="scroll-thin max-h-56 overflow-y-auto pr-1">
                {list.map((c) => (
                  <li key={c.id}>
                    <button
                      role="option"
                      aria-selected={c.id === cityId}
                      onClick={() => choose(c.id)}
                      className="hover-tint ink flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm"
                    >
                      {c.name}
                      {c.id === cityId && <Check size={15} />}
                    </button>
                  </li>
                ))}
                {list.length === 0 && <li className="muted px-3 py-2 text-sm">No city found</li>}
              </ul>
            </div>
          )}
        </div>
        <span className="muted text-xs">{CITIES.length} cities · KZ</span>
      </div>

      {state === "error" && (
        <div className="muted flex flex-1 flex-col items-center justify-center gap-2 py-6 text-sm">
          <WifiOff size={22} /> Weather unavailable offline
        </div>
      )}

      {state !== "error" && (
        <>
          <div className={`mt-3 flex items-center justify-between transition-opacity ${state === "loading" ? "opacity-40" : ""}`}>
            <div>
              <div className="ink text-[56px] font-semibold leading-none tracking-tighter">
                {wx ? sign(wx.temp) : "--"}
                <span className="muted text-3xl font-medium">°C</span>
              </div>
              <div className="ink mt-1.5 text-sm font-medium">{cur?.label ?? "Loading…"}</div>
              {wx && <div className="muted text-xs">Feels like {sign(wx.feels)}°</div>}
            </div>
            <div className="flex flex-col items-end gap-2">
              <CurIcon size={52} strokeWidth={1.4} className="ink" />
              <div className="muted flex gap-3 text-xs">
                <span className="flex items-center gap-1"><Droplets size={13} />{wx ? `${round(wx.hum)}%` : "--"}</span>
                <span className="flex items-center gap-1"><Wind size={13} />{wx ? `${wx.wind.toFixed(1)} m/s` : "--"}</span>
              </div>
            </div>
          </div>

          <div className="hairline mt-4 grid grid-cols-3 gap-2 border-t pt-3">
            {(wx?.daily.slice(1) ?? [null, null, null]).map((d, i) => {
              const Ic = d ? describe(d.code).Icon : Cloud;
              return (
                <div key={i} className="flex flex-col items-center gap-1 text-center">
                  <span className="muted text-xs font-medium">
                    {d ? new Date(d.date + "T12:00").toLocaleDateString("en-GB", { weekday: "short" }) : "—"}
                  </span>
                  <Ic size={20} strokeWidth={1.6} className="ink" />
                  <span className="ink text-xs font-medium">
                    {d ? `${sign(d.max)}°` : "--"} <span className="muted">{d ? `${sign(d.min)}°` : ""}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
