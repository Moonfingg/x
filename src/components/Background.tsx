import { useMemo } from "react";

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ground edge of the green field (matches the field path below)
const edge = (x: number) => (x < 700 ? 560 + (x / 700) * 24 : 584 - ((x - 700) / 740) * 44);

interface Blob { cx: number; cy: number; r: number }

function makeBushes(): { cx: number; blobs: Blob[] }[] {
  const r = rng(7);
  const groups: { cx: number; blobs: Blob[] }[] = [];
  const ranges: [number, number][] = [
    [-10, 190], [380, 640], [640, 900], [900, 1160], [1160, 1450],
  ];
  ranges.forEach(([a, b]) => {
    const blobs: Blob[] = [];
    for (let x = a; x < b; x += 9 + r() * 7) {
      const scale = 0.55 + (x / 1440) * 1.1;
      const n = 2 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        const rad = (5 + r() * 8) * scale;
        blobs.push({
          cx: x + (r() - 0.5) * 14,
          cy: edge(x) + 4 - r() * rad * 1.7,
          r: rad,
        });
      }
    }
    groups.push({ cx: (a + b) / 2, blobs });
  });
  return groups;
}

const CLOUDS = [
  { y: 70, s: 1.25, d: 150, delay: -20 },
  { y: 150, s: 0.8, d: 190, delay: -120 },
  { y: 40, s: 0.65, d: 230, delay: -60 },
  { y: 215, s: 1.0, d: 170, delay: -90 },
];

const STRIPES = [
  "M-20 596 C120 586 250 592 380 600",
  "M30 612 C150 600 260 606 340 612",
  "M470 600 C640 592 760 600 880 612",
  "M560 618 C700 606 820 612 960 626",
  "M900 588 C1040 574 1160 566 1300 560",
  "M1000 604 C1140 590 1260 582 1440 574",
  "M1100 620 C1220 606 1340 598 1460 590",
  "M700 590 C820 592 900 584 1000 578",
];

export default function Background() {
  const bushes = useMemo(makeBushes, []);
  const stars = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: 55 }, () => ({
      x: r() * 100,
      y: r() * 55,
      s: 1 + r() * 2.2,
      d: 2.5 + r() * 4,
      delay: -r() * 6,
    }));
  }, []);

  return (
    <div className="fixed inset-0 -z-0 overflow-hidden" aria-hidden>
      {/* sky */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, var(--sky) 0%, var(--sky) 35%, var(--sky2) 100%)" }} />

      {/* stars (visible at night) */}
      <div className="absolute inset-0" style={{ opacity: "var(--stars)" }}>
        {stars.map((s, i) => (
          <span
            key={i}
            className="twinkle absolute rounded-full bg-white"
            style={{
              left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s,
              animationDuration: `${s.d}s`, animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>

      {/* sun / moon */}
      <div
        className="glow absolute rounded-full"
        style={{
          right: "20%", top: "17%", width: "clamp(70px, 9vw, 130px)", aspectRatio: "1",
          background: "var(--orb)",
          boxShadow: "0 0 0 18px color-mix(in srgb, var(--orb) 22%, transparent), 0 0 90px 30px color-mix(in srgb, var(--orb) 45%, transparent)",
        }}
      />

      {/* landscape */}
      <svg
        className="absolute bottom-0 left-0 w-full"
        style={{ height: "clamp(380px, 68vh, 800px)" }}
        viewBox="0 0 1440 640"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <path
            id="cloud"
            d="M10 70 C-6 70 -6 47 18 45 C18 27 44 19 58 31 C66 5 106 -1 124 23 C142 11 172 21 172 42 C194 40 202 70 178 70 Z"
          />
          <path id="streak" d="M0 9 Q70 -6 160 6 Q80 16 0 9 Z" />
        </defs>

        {/* drifting clouds */}
        {CLOUDS.map((c, i) => (
          <g key={i} transform={`translate(0 ${c.y}) scale(${c.s})`}>
            <use
              href={i % 3 === 2 ? "#streak" : "#cloud"}
              className="drift"
              style={{ fill: "var(--cloud)", animationDuration: `${c.d}s`, animationDelay: `${c.delay}s`, opacity: 0.95 }}
            />
          </g>
        ))}

        {/* cloud bank */}
        <g className="bob" style={{ animationDuration: "17s" }}>
          <path
            style={{ fill: "var(--cloud2)" }}
            d="M-20 640 L-20 300 C30 270 90 262 140 286 C170 240 250 232 290 268 C340 242 420 256 440 296 C500 274 570 288 600 330 L600 640 Z"
          />
        </g>
        <g className="bob" style={{ animationDuration: "13s", animationDelay: "-4s" }}>
          <path
            style={{ fill: "var(--cloud)" }}
            d="M-20 640 L-20 340 C20 312 72 304 122 324 C142 276 232 268 272 306 C322 278 402 292 422 336 C472 314 542 322 562 362 C602 332 682 338 704 364 C734 308 824 288 884 318 C924 280 1014 280 1054 320 C1104 298 1174 308 1204 348 C1254 318 1334 328 1364 358 C1394 338 1434 342 1464 356 L1464 640 Z"
          />
        </g>

        {/* tree */}
        <g className="treesway" style={{ fill: "var(--tree)" }}>
          <path d="M255 566 L258 490 L268 490 L271 566 Z" />
          <circle cx="262" cy="425" r="52" />
          <circle cx="222" cy="455" r="38" />
          <circle cx="304" cy="452" r="40" />
          <circle cx="262" cy="488" r="44" />
          <circle cx="216" cy="496" r="28" />
          <circle cx="310" cy="494" r="30" />
          <circle cx="240" cy="392" r="30" />
          <circle cx="285" cy="396" r="30" />
          {[[196, 440, 9], [330, 430, 8], [200, 520, 7], [330, 515, 8], [262, 372, 8], [228, 372, 6], [300, 372, 6]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>

        {/* shrubs */}
        {bushes.map((g, gi) => (
          <g
            key={gi}
            className="sway"
            style={{
              fill: "var(--bush)",
              transformOrigin: `${g.cx}px 600px`,
              animationDuration: `${5 + gi * 1.3}s`,
              animationDelay: `${-gi * 1.7}s`,
            }}
          >
            {g.blobs.map((b, i) => (
              <circle key={i} cx={b.cx} cy={b.cy} r={b.r} />
            ))}
          </g>
        ))}

        {/* field */}
        <path
          style={{ fill: "var(--field)" }}
          d="M-10 560 C300 574 500 592 700 586 C1000 572 1250 546 1450 540 L1450 640 L-10 640 Z"
        />
        {STRIPES.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            strokeLinecap="round"
            style={{ stroke: "var(--field2)", strokeWidth: 3 + (i % 4) * 2.5, opacity: 0.85 }}
          />
        ))}
      </svg>

      <div className="grain" />
    </div>
  );
}
