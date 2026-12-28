import { useEffect, useState } from "react";

interface IntroLoaderProps {
  durationMs?: number;
  onReveal?: () => void;
  onComplete?: () => void;
}

type BannerStage = "none" | "guest" | "welcome";

const BANNERS = {
  guest: {
    title: "Guest Access Granted",
    topMeta: "PRTS.OS // IDENTITY VERIFIED",
    bottomLeft: "CLEARANCE: GUEST",
    bottomRight: "ACCESS GRANTED",
  },
  welcome: {
    title: "Welcome",
    topMeta: "PRTS.OS // SESSION INITIALIZED",
    bottomLeft: "TERMINAL: ACTIVE",
    bottomRight: "DOSSIER LINKED",
  },
} as const;

// Smooth ease-in-out curve shared by both beams and the % counter
function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function IntroLoader({
  durationMs = 2600,
  onReveal,
  onComplete,
}: IntroLoaderProps) {
  const [beamProgress, setBeamProgress] = useState(0); // 0 -> 1
  const [pulseProgress, setPulseProgress] = useState(0); // 0 -> 1 after lock
  const [locked, setLocked] = useState(false);

  const [showLoaderCore, setShowLoaderCore] = useState(true);
  const [banner, setBanner] = useState<BannerStage>("none");
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const convergeMs = durationMs * 0.7; // Beams & counter finish at 70%
    const pulseMs = durationMs * 0.22;   // Impact pulse finishes right at 92%

    const tick = (now: number) => {
      const elapsed = now - start;

      if (elapsed < convergeMs) {
        const eased = easeInOutCubic(elapsed / convergeMs);
        setBeamProgress(eased);
        rafId = requestAnimationFrame(tick);
      } else {
        setBeamProgress(1);
        setLocked(true);

        const p = Math.min(1, (elapsed - convergeMs) / pulseMs);
        setPulseProgress(p);
        if (p < 1) rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const t1 = durationMs * 0.92;
    const guestTimer = setTimeout(() => {
      setShowLoaderCore(false);
      setBanner("guest");
    }, t1);

    const welcomeTimer = setTimeout(() => {
      setBanner("welcome");
    }, t1 + 3050);

    const curtainTimer = setTimeout(() => {
      setBanner("none");
      setCurtainOpen(true);
      onReveal?.();
    }, t1 + 3050 + 2900);

    const doneTimer = setTimeout(() => {
      setDone(true);
      onComplete?.();
    }, t1 + 3050 + 2900 + 900);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(guestTimer);
      clearTimeout(welcomeTimer);
      clearTimeout(curtainTimer);
      clearTimeout(doneTimer);
    };
  }, [durationMs, onReveal, onComplete]);

  if (done) return null;

  const pct = Math.round(beamProgress * 100);
  const activeBanner = banner !== "none" ? BANNERS[banner] : null;

  return (
    <div className="no-print fixed inset-0 z-[70] flex items-center justify-center overflow-hidden pointer-events-none">
      {/* Split Curtains */}
      <div
        className={`absolute inset-x-0 top-0 h-1/2 bg-[#050505] transition-transform duration-[850ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${
          curtainOpen ? "-translate-y-full" : "translate-y-0"
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-1/2 bg-[#050505] transition-transform duration-[850ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${
          curtainOpen ? "translate-y-full" : "translate-y-0"
        }`}
      />

      {/* Stage 1: Edge-to-Edge Dual-Line Converging Loader (100% Synced) */}
      {showLoaderCore && (
        <div className="relative z-10 w-full flex flex-col gap-4">
          <div className="px-4 sm:px-8 flex justify-between font-mono-tech text-[10px] tracking-widest text-neutral-400">
            <span>PRTS // INITIALIZING</span>
            <span className="font-bold tabular-nums text-[var(--ak-accent)]">
              {String(pct).padStart(2, "0")}%
            </span>
          </div>

          <div className="relative w-full h-9 flex items-center justify-center">
            {/* Full-width guide rail */}
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/10" />

            {/* Left Beam */}
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-1/2 h-[1.5px] origin-left bg-[var(--ak-accent)] shadow-[0_0_10px_var(--ak-glow)] after:content-[''] after:absolute after:right-0 after:top-1/2 after:-translate-y-1/2 after:w-3.5 after:h-[3px] after:bg-white"
              style={{ transform: `scaleX(${beamProgress})` }}
            />

            {/* Right Beam */}
            <div
              className="absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-[1.5px] origin-right bg-[var(--ak-accent)] shadow-[0_0_10px_var(--ak-glow)] after:content-[''] after:absolute after:left-0 after:top-1/2 after:-translate-y-1/2 after:w-3.5 after:h-[3px] after:bg-white"
              style={{ transform: `scaleX(${beamProgress})` }}
            />

            {/* Impact Pulse Ring (fires the exact frame beams hit center) */}
            {locked && (
              <div
                className="absolute left-1/2 top-1/2 w-6 h-6 border border-[var(--ak-accent)]"
                style={{
                  transform: `translate(-50%, -50%) rotate(45deg) scale(${0.6 + pulseProgress * 2.4})`,
                  opacity: 1 - pulseProgress,
                }}
              />
            )}

            {/* Center Lock-On Diamond */}
            <div
              className="relative z-10 w-2.5 h-2.5 border-[1.5px] border-[var(--ak-accent)] transition-colors duration-150"
              style={{
                transform: `rotate(${beamProgress * 225}deg) scale(${locked ? 1.25 : 1})`,
                backgroundColor: locked ? "var(--ak-accent)" : "#050505",
                boxShadow: locked ? "0 0 12px var(--ak-glow)" : "none",
              }}
            />
          </div>

          <div className="px-4 sm:px-8 flex justify-between font-mono-tech text-[10px] tracking-widest text-neutral-500">
            <span>SYNC // VECTOR-L</span>
            <span
              className="uppercase font-bold tracking-[0.2em] tabular-nums"
              style={{ color: locked ? "var(--ak-accent)" : undefined }}
            >
              {locked ? "WELCOME" : `${pct}%`}
            </span>
            <span>VECTOR-R // SYNC</span>
          </div>
        </div>
      )}

      {/* Stage 2 & 3: Guest Access Granted -> Welcome */}
      {activeBanner && (
        <div
          key={banner}
          className="relative z-20 flex flex-col items-center gap-3 w-full max-w-2xl px-4"
          style={{ animation: "ak-banner-opacity 3s ease-in-out forwards" }}
        >
          <div
            className="flex items-center gap-2.5 font-mono-tech text-[9px] sm:text-[10px] tracking-[0.3em] uppercase text-neutral-400"
            style={{ animation: "ak-meta-reveal 3s ease-out forwards" }}
          >
            <span className="w-1.5 h-1.5 inline-block bg-[var(--ak-accent)]" />
            <span>{activeBanner.topMeta}</span>
          </div>

          <div className="w-full flex items-center gap-2">
            <span className="font-mono-tech text-[10px] text-white/30 leading-none">+</span>
            <div
              className="h-px w-full bg-white/20 origin-center"
              style={{ animation: "ak-rule-draw 3s linear forwards" }}
            />
            <span className="font-mono-tech text-[10px] text-white/30 leading-none">+</span>
          </div>

          <div className="relative inline-flex items-center justify-center font-display font-light text-lg sm:text-2xl md:text-3xl uppercase text-white py-1">
            <span
              className="block whitespace-nowrap tracking-[0.2em] px-3"
              style={{ animation: "ak-clip-unmask 3s linear forwards" }}
            >
              {activeBanner.title}
            </span>
            <span
              className="absolute inset-0 flex items-center justify-start pointer-events-none"
              style={{ animation: "ak-slide-left 3s linear forwards" }}
              aria-hidden="true"
            >
              <svg
                className="-translate-x-full"
                style={{ animation: "ak-bracket-flash 3s linear forwards" }}
                width="11"
                height="26"
                viewBox="0 0 11 26"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M11 2 H1.5 V13" />
              </svg>
            </span>
            <span
              className="absolute inset-0 flex items-center justify-end pointer-events-none"
              style={{ animation: "ak-slide-right 3s linear forwards" }}
              aria-hidden="true"
            >
              <svg
                className="translate-x-full"
                style={{ animation: "ak-bracket-flash 3s linear forwards" }}
                width="11"
                height="26"
                viewBox="0 0 11 26"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M0 24 H9.5 V13" />
              </svg>
            </span>
          </div>

          <div className="w-full flex items-center gap-2">
            <span className="font-mono-tech text-[10px] text-white/30 leading-none">+</span>
            <div
              className="h-px w-full bg-white/20 origin-center"
              style={{ animation: "ak-rule-draw 3s linear forwards" }}
            />
            <span className="font-mono-tech text-[10px] text-white/30 leading-none">+</span>
          </div>

          <div
            className="flex items-center gap-4 font-mono-tech text-[9px] tracking-[0.26em] uppercase text-neutral-500"
            style={{ animation: "ak-meta-reveal 3s ease-out forwards" }}
          >
            <span>{activeBanner.bottomLeft}</span>
            <span className="text-white/20">|</span>
            <span>{activeBanner.bottomRight}</span>
          </div>
        </div>
      )}
    </div>
  );
}
