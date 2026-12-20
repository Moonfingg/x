import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, Search } from "lucide-react";

const ENGINES = [
  { id: "google", name: "Google", url: "https://www.google.com/search?q=" },
  { id: "yandex", name: "Yandex", url: "https://yandex.com/search/?text=" },
  { id: "ddg", name: "DuckDuckGo", url: "https://duckduckgo.com/?q=" },
];

export default function Hero({ onSecret }: { onSecret?: () => void }) {
  const [now, setNow] = useState(new Date());
  const [q, setQ] = useState("");
  const [engine, setEngine] = useState(() => localStorage.getItem("moonfing.engine") || "google");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const h = now.getHours();
  const greet = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  const date = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const current = ENGINES.find((e) => e.id === engine) ?? ENGINES[0];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    if (!v) return;
    const isUrl = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/.*)?$/i.test(v);
    window.location.href = isUrl ? (v.startsWith("http") ? v : `https://${v}`) : current.url + encodeURIComponent(v);
  };

  return (
    <section className="fade-up mx-auto flex w-full max-w-2xl flex-col items-center px-5 text-center">
      <p className="muted text-sm font-medium tracking-wide">{date}</p>
      <h1 className="ink mt-1 text-[88px] font-semibold leading-none tracking-tighter sm:text-[128px]" style={{ fontVariantNumeric: "tabular-nums" }}>
        {time}
      </h1>
      <p className="ink mt-3 text-xl font-medium">{greet}</p>

      <form onSubmit={submit} className="glass relative mt-7 flex w-full items-center !rounded-full p-1.5 pl-5">
        <Search size={19} className="muted shrink-0" />
        <input
          value={q}
          onChange={(e) => {
            const v = e.target.value;
            if (v.trim() === "1234") {
              setQ("");
              onSecret?.();
              return;
            }
            setQ(v);
          }}
          placeholder={`Search ${current.name} or type a URL`}
          className="ink min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[15px] outline-none placeholder:text-[color:color-mix(in_srgb,var(--ink)_50%,transparent)]"
          aria-label="Search"
        />
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="hover-tint ink flex items-center gap-1 rounded-full px-3 py-2 text-[13px] font-medium"
          >
            {current.name} <ChevronDown size={14} />
          </button>
          {open && (
            <div className="glass pop absolute right-0 top-full z-20 mt-2 w-40 p-1.5 text-left !rounded-2xl">
              {ENGINES.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    setEngine(e.id);
                    localStorage.setItem("moonfing.engine", e.id);
                    setOpen(false);
                  }}
                  className="hover-tint ink block w-full rounded-xl px-3 py-2 text-left text-sm"
                  style={e.id === engine ? { fontWeight: 600 } : undefined}
                >
                  {e.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          type="submit"
          aria-label="Search"
          className="ml-1 grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform hover:scale-105"
          style={{ background: "var(--ink)", color: "var(--cloud)" }}
        >
          <ArrowRight size={18} />
        </button>
      </form>
    </section>
  );
}
