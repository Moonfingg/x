export default function Logo() {
  return (
    <a href="/" className="flex items-center gap-3 select-none" aria-label="Moonfing">
      <span
        className="grid h-11 w-11 place-items-center rounded-xl shadow-[0_6px_18px_-8px_rgba(0,0,0,0.4)]"
        style={{ background: "var(--cloud)" }}
      >
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <path
            d="M21.5 4.2a12.2 12.2 0 1 0 6.3 19.6A10 10 0 0 1 21.5 4.2Z"
            style={{ fill: "var(--tree)" }}
          />
          <circle cx="23.6" cy="11" r="1.5" style={{ fill: "var(--bush)" }} />
          <circle cx="27" cy="16" r="1" style={{ fill: "var(--bush)" }} />
        </svg>
      </span>
      <span className="ink text-[26px] font-semibold tracking-tight">Moonfing</span>
    </a>
  );
}
