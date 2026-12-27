interface HudPanelProps {
  code: string;
  title: string;
  index?: string; // e.g. "01", "02", "04" for the ghost watermark
  revealed: boolean;
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

export function HudPanel({
  code,
  title,
  index,
  revealed,
  delayMs = 0,
  className = "",
  children,
}: HudPanelProps) {
  return (
    <section
      style={{ animationDelay: `${delayMs}ms` }}
      className={[
        "relative overflow-hidden bg-[#0c0c0c]/90 border border-white/15",
        "transition-colors hover:border-white/35",
        revealed ? "ak-panel-boot" : "opacity-0",
        className,
      ].join(" ")}
    >
      {/* Corner registration ticks */}
      <span className="pointer-events-none absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-[var(--ak-accent)]" />
      <span className="pointer-events-none absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-white/40" />

      {/* Oversized cropped ghost watermark */}
      {index && (
        <span
          aria-hidden="true"
          className="pointer-events-none select-none font-display font-black text-[96px] leading-none text-white/[0.03] absolute -right-2 -bottom-4 tracking-tighter"
        >
          {index}
        </span>
      )}

      {/* PRTS Header Bar */}
      <header className="ri-dot-header flex items-center justify-between gap-2 px-3 py-2 border-b border-white/15 bg-black/60">
        <div className="flex items-center gap-2 min-w-0">
          {/* Hard inverted badge */}
          <span className="ri-chamfer-sm bg-white text-black font-mono-tech text-[10px] font-bold px-2 py-0.5 tracking-wider shrink-0">
            {code}
          </span>
          <h2 className="font-display text-xs font-bold tracking-[0.2em] uppercase text-white truncate">
            {title}
          </h2>
        </div>

        {/* Tiny diamond status pip */}
        <span className="flex items-center gap-1.5 font-mono-tech text-[9px] text-neutral-500 shrink-0">
          <span className="inline-block w-1.5 h-1.5 rotate-45 bg-[var(--ak-accent)]" />
          ONLINE
        </span>
      </header>

      {/* Panel Body */}
      <div className="relative z-10 p-4">{children}</div>
    </section>
  );
}
