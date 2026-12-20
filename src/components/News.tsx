import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Newspaper } from "lucide-react";

type Tab = "kz" | "world";
interface Item {
  title: string;
  link: string;
  source: string;
  date?: string;
}

const FALLBACK: Record<Tab, Item[]> = {
  kz: [
    { title: "Latest headlines from Kazakhstan", link: "https://tengrinews.kz/", source: "Tengrinews" },
    { title: "Official news agency: politics, society, economy", link: "https://www.inform.kz/", source: "Kazinform" },
    { title: "Business and finance news of Kazakhstan", link: "https://kapital.kz/", source: "Kapital.kz" },
    { title: "Almaty city news and updates", link: "https://almaty.tv/", source: "Almaty TV" },
  ],
  world: [
    { title: "Top stories from around the world", link: "https://www.bbc.com/news", source: "BBC News" },
    { title: "Global news, markets and politics", link: "https://www.reuters.com/", source: "Reuters" },
    { title: "Technology news and analysis", link: "https://www.theverge.com/", source: "The Verge" },
    { title: "Science and discovery", link: "https://www.nature.com/news", source: "Nature" },
  ],
};

const FEEDS: Record<Tab, { url: string; source: string }[]> = {
  kz: [{ url: "https://tengrinews.kz/news.rss", source: "Tengrinews" }],
  world: [
    { url: "https://feeds.bbci.co.uk/news/world/rss.xml", source: "BBC News" },
    { url: "https://www.theverge.com/rss/index.xml", source: "The Verge" },
  ],
};

async function loadFeed(url: string, source: string, signal: AbortSignal): Promise<Item[]> {
  const r = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`, { signal });
  const j = await r.json();
  if (j.status !== "ok") throw new Error("feed");
  return (j.items as { title: string; link: string; pubDate: string }[])
    .slice(0, 6)
    .map((i) => ({ title: i.title.trim(), link: i.link, source, date: i.pubDate }));
}

function ago(d?: string) {
  if (!d) return "";
  const t = new Date(d.replace(" ", "T") + (d.includes("T") || d.includes("Z") ? "" : "Z")).getTime();
  if (isNaN(t)) return "";
  const m = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (m < 60) return `${m}m ago`;
  if (m < 1440) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
}

export default function News() {
  const [tab, setTab] = useState<Tab>("kz");
  const [feeds, setFeeds] = useState<Record<Tab, Item[]>>(FALLBACK);
  const [live, setLive] = useState<Record<Tab, boolean>>({ kz: false, world: false });
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    (["kz", "world"] as Tab[]).forEach((t) => {
      Promise.allSettled(FEEDS[t].map((f) => loadFeed(f.url, f.source, ctrl.signal))).then((res) => {
        const lists = res.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
        if (!lists.length) return;
        // interleave sources
        const merged: Item[] = [];
        for (let i = 0; i < 6; i++) lists.forEach((l) => l[i] && merged.push(l[i]));
        setFeeds((f) => ({ ...f, [t]: merged.slice(0, 8) }));
        setLive((l) => ({ ...l, [t]: true }));
      });
    });
    return () => ctrl.abort();
  }, []);

  const items = feeds[tab];
  const safeIdx = idx % items.length;
  const item = items[safeIdx];

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setIdx((i) => i + 1), 6500);
    return () => clearInterval(t);
  }, [paused, tab]);

  const next = useMemo(() => items[(safeIdx + 1) % items.length], [items, safeIdx]);

  return (
    <div
      className="glass fade-up flex flex-col p-5"
      style={{ animationDelay: "0.2s" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="flex items-center justify-between">
        <div className="ink flex items-center gap-2 text-sm font-semibold">
          <Newspaper size={16} /> News
          <span className="flex items-center gap-1 text-[11px] font-medium muted">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: live[tab] ? "#3fbf72" : "var(--bush)" }} />
            {live[tab] ? "Live" : "Curated"}
          </span>
        </div>
        <div className="tint flex rounded-full p-0.5 text-xs font-medium">
          {([["kz", "Kazakhstan"], ["world", "World"]] as [Tab, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => { setTab(id); setIdx(0); }}
              className={`rounded-full px-3 py-1 transition-colors ${tab === id ? "" : "muted"}`}
              style={tab === id ? { background: "var(--ink)", color: "var(--cloud)" } : undefined}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <a
        key={tab + safeIdx}
        href={item.link}
        target="_blank"
        rel="noreferrer"
        className="pop group mt-4 flex flex-1 flex-col justify-between rounded-2xl p-4 transition-transform hover:-translate-y-0.5"
        style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--tree) 32%, transparent), color-mix(in srgb, var(--bush) 22%, transparent))" }}
      >
        <div className="flex items-center justify-between text-xs">
          <span className="ink rounded-full px-2.5 py-0.5 font-semibold" style={{ background: "color-mix(in srgb, var(--ink) 10%, transparent)" }}>
            {item.source}
          </span>
          <span className="muted">{ago(item.date)}</span>
        </div>
        <h3 className="ink mt-3 line-clamp-3 text-[19px] font-semibold leading-snug tracking-tight">{item.title}</h3>
        <span className="ink mt-3 flex items-center gap-1 text-xs font-medium opacity-70 group-hover:opacity-100">
          Read story <ArrowUpRight size={14} />
        </span>
      </a>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="muted min-w-0 flex-1 truncate text-xs">
          <span className="font-semibold">Next: </span>{next.title}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button aria-label="Previous" onClick={() => setIdx(safeIdx - 1 + items.length)} className="hover-tint ink grid h-7 w-7 place-items-center rounded-full">
            <ChevronLeft size={16} />
          </button>
          {items.map((_, i) => (
            <button
              key={i}
              aria-label={`Story ${i + 1}`}
              onClick={() => setIdx(i)}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: i === safeIdx ? 18 : 6,
                background: i === safeIdx ? "var(--ink)" : "color-mix(in srgb, var(--ink) 25%, transparent)",
              }}
            />
          ))}
          <button aria-label="Next" onClick={() => setIdx(safeIdx + 1)} className="hover-tint ink grid h-7 w-7 place-items-center rounded-full">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
