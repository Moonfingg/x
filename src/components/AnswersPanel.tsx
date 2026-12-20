import { useEffect, useMemo, useRef, useState } from "react";
import { ANSWERS } from "../data/answers";

const RU = "йцукенгшщзхъфывапролджэячсмитьбюё";
const EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`";
const MAP: Record<string, string> = {};
for (let i = 0; i < RU.length; i++) MAP[RU[i]] = EN[i];

const conv = (s: string) => [...s.toLowerCase()].map((c) => MAP[c] ?? c).join("");
const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/_+/g, " ");
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const DATA = ANSWERS.map((d) => ({ ...d, h: norm(`${d.n} ${d.q} ${d.a}`) }));

function Hl({ text, toks }: { text: string; toks: string[] }) {
  if (!toks.length) return <>{text}</>;
  const re = new RegExp(`(${toks.map((t) => reEsc(t).replace(/'/g, "['’]")).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((p, i) =>
        i % 2 ? (
          <mark key={i} style={{ background: "#fde68a", color: "inherit" }}>{p}</mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export default function AnswersPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  // Всё состояние живёт в памяти, пока страница не обновлена.
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const savedScroll = useRef(0);

  const { toks, res } = useMemo(() => {
    const raw = q.trim();
    if (!raw) return { toks: [] as string[], res: DATA };
    const variants = [...new Set([norm(raw), norm(conv(raw))])].map((v) => v.split(/\s+/).filter(Boolean));
    for (const v of variants) {
      const r = DATA.filter((d) => v.every((t) => d.h.includes(t)));
      if (r.length) {
        if (v.length === 1 && /^\d+$/.test(v[0])) r.sort((a, b) => Number(b.n === +v[0]) - Number(a.n === +v[0]));
        return { toks: v, res: r };
      }
    }
    return { toks: variants[0], res: [] as typeof DATA };
  }, [q]);

  // закрытие при уходе со вкладки / окна и по Esc
  useEffect(() => {
    if (!open) return;
    const hide = () => onClose();
    const vis = () => document.hidden && hide();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return hide();
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!res.length) return;
        setSel((s) => {
          const n = (s + (e.key === "ArrowDown" ? 1 : -1) + res.length) % res.length;
          scrollRef.current?.querySelector<HTMLElement>(`[data-i="${n}"]`)?.scrollIntoView({ block: "nearest" });
          return n;
        });
      } else if (document.activeElement !== inputRef.current && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        inputRef.current?.focus();
      }
    };
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("blur", hide);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("blur", hide);
      document.removeEventListener("keydown", key);
    };
  }, [open, onClose, res.length]);

  // при открытии: фокус и прежняя позиция прокрутки
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      if (scrollRef.current) scrollRef.current.scrollTop = savedScroll.current;
    });
  }, [open]);

  return (
    <div
      aria-hidden={!open}
      style={{
        display: open ? "flex" : "none",
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        flexDirection: "column",
        background: "#fff",
        color: "#111",
        fontFamily: "-apple-system,'Segoe UI',Roboto,Arial,sans-serif",
      }}
    >
      <div style={{ padding: "12px 16px", borderBottom: "1px solid #e5e5e5" }}>
        <div style={{ maxWidth: 820, margin: "0 auto" }}>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                scrollRef.current?.querySelector<HTMLElement>(`[data-i="${sel}"]`)?.scrollIntoView({ block: "center" });
              }
            }}
            placeholder="Поиск…"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            style={{ width: "100%", fontSize: 18, padding: "12px 14px", border: "2px solid #ccc", borderRadius: 10, outline: "none", background: "#fff", color: "#111" }}
          />
          <div style={{ fontSize: 13, color: "#666", marginTop: 6 }}>
            {q.trim() ? `Найдено: ${res.length} из ${DATA.length}` : `Всего: ${DATA.length}`}
          </div>
        </div>
      </div>
      <div
        ref={scrollRef}
        onScroll={(e) => (savedScroll.current = e.currentTarget.scrollTop)}
        style={{ flex: 1, overflowY: "auto" }}
      >
        <div style={{ maxWidth: 820, margin: "0 auto" }}>
          {res.length === 0 && <div style={{ padding: 40, textAlign: "center", color: "#888" }}>Ничего не найдено</div>}
          {res.map((d, i) => (
            <div
              key={d.n}
              data-i={i}
              onClick={() => setSel(i)}
              style={{ display: "flex", gap: 12, padding: "12px 16px", borderBottom: "1px solid #eee", background: q.trim() && i === sel ? "#f1f6ff" : "transparent", textAlign: "left" }}
            >
              <div style={{ color: "#999", minWidth: 32 }}>{d.n}.</div>
              <div>
                <p style={{ margin: "0 0 4px" }}><Hl text={d.q} toks={toks} /></p>
                <p style={{ margin: 0, fontWeight: 600, color: "#15803d" }}>✓ <Hl text={d.a} toks={toks} /></p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
