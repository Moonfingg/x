import { BookOpen, Code, Landmark, Mail, Map, Play, Send, ShoppingBag } from "lucide-react";

const LINKS = [
  { name: "Mail", url: "https://mail.google.com", Icon: Mail },
  { name: "YouTube", url: "https://www.youtube.com", Icon: Play },
  { name: "2GIS", url: "https://2gis.kz", Icon: Map },
  { name: "Kaspi", url: "https://kaspi.kz", Icon: ShoppingBag },
  { name: "eGov", url: "https://egov.kz", Icon: Landmark },
  { name: "Telegram", url: "https://web.telegram.org", Icon: Send },
  { name: "GitHub", url: "https://github.com", Icon: Code },
  { name: "Wiki", url: "https://www.wikipedia.org", Icon: BookOpen },
];

export default function QuickLinks() {
  return (
    <div className="glass fade-up p-5" style={{ animationDelay: "0.3s" }}>
      <div className="ink mb-3 text-sm font-semibold">Quick access</div>
      <div className="grid grid-cols-4 gap-x-2 gap-y-3">
        {LINKS.map(({ name, url, Icon }, i) => (
          <a key={name} href={url} className="group flex flex-col items-center gap-1.5">
            <span
              className="grid h-12 w-12 place-items-center rounded-2xl transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-105"
              style={{
                background: `color-mix(in srgb, ${i % 2 ? "var(--bush)" : "var(--tree)"} 28%, transparent)`,
                color: "var(--ink)",
              }}
            >
              <Icon size={20} strokeWidth={1.8} />
            </span>
            <span className="muted text-[11px] font-medium group-hover:text-[color:var(--ink)]">{name}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
