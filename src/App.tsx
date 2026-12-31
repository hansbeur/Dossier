import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { HudPanel } from "./components/HudPanel";
import { IntroLoader } from "./components/IntroLoader";
import { ScrambleText } from "./components/ScrambleText";
import { useParallax } from "./hooks/useParallax";
import { WriteupsPanel } from "./components/WriteupsPanel";

const INTRO_STORAGE_KEY = "prts_intro_seen";
const BASE_DELAY_MS = 600; // Wait for split curtains to clear
const STEP_MS = 400;       // Delay between each panel after intro

const SKILLS = [
  { name: "TypeScript / React", level: 8 },
  { name: "Python / Bash", level: 8 },
  { name: "Networking", level: 9 },
  { name: "Security Ops", level: 8 },
];

function hasSeenIntro(): boolean {
  try {
    return sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export default function App() {
  const stageRef = useRef<HTMLDivElement>(null);
  useParallax(stageRef, 0.08);

  const location = useLocation();
  const navigate = useNavigate();

  const isDeepLink = location.pathname !== "/";
  const isResumeOpen = location.pathname === "/resume";

  const [introKey, setIntroKey] = useState(0);
  const [showIntro, setShowIntro] = useState(() => !hasSeenIntro() && !isDeepLink);
  const [usedIntro, setUsedIntro] = useState(() => !hasSeenIntro() && !isDeepLink);
  const [revealed, setRevealed] = useState(() => hasSeenIntro() || isDeepLink);
  const [scrambleTrigger, setScrambleTrigger] = useState(() =>
    hasSeenIntro() || isDeepLink ? 1 : 0
  );
  const [clock, setClock] = useState(() => new Date().toLocaleTimeString("en-GB"));

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString("en-GB"));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // ESC key closes the full-screen /resume Dossier overlay
  useEffect(() => {
    if (!isResumeOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") navigate("/");
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isResumeOpen, navigate]);

  const handleReveal = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions in private browsing
    }
    setRevealed(true);
    setScrambleTrigger((n) => n + 1);
  }, []);

  const replayIntro = () => {
    navigate("/");
    setRevealed(false);
    setUsedIntro(true);
    setShowIntro(true);
    setIntroKey((k) => k + 1);
  };

  // Snappy entrance on reload/deep-link, full stagger after intro
  const delayBase = usedIntro ? BASE_DELAY_MS : 0;
  const delayStep = usedIntro ? STEP_MS : 100;

  return (
    <div
      ref={stageRef}
      className="relative min-h-[100dvh] overflow-x-clip bg-[#050505] text-white px-4 sm:px-6 lg:px-8 pt-14 pb-12 flex flex-col justify-center"
    >
      {/* Parallax Background Grid Layer */}
      <div className="ak-grid-bg ak-parallax-bg fixed pointer-events-none" />

      {showIntro && (
        <IntroLoader key={introKey} durationMs={2600} onReveal={handleReveal} />
      )}

      {/* PERSISTENT PRTS TOP TELEMETRY BAR (h-11 = 44px) */}
      <header
        style={{ animationDelay: `${Math.max(0, delayBase - 150)}ms` }}
        className={[
          "no-print fixed top-0 left-0 right-0 z-[60] h-11 px-4 sm:px-6 lg:px-8",
          "flex items-center justify-between bg-[#050505] border-b border-white/15",
          "font-mono-tech text-[10px] tracking-[0.18em] uppercase text-neutral-400",
          revealed ? "ak-panel-boot" : "opacity-0 pointer-events-none",
        ].join(" ")}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 text-white font-bold hover:text-[var(--ak-accent)] transition-colors cursor-pointer"
          >
            <span className="inline-block w-2 h-2 rotate-45 bg-[var(--ak-accent)]" />
            PRTS // TERMINAL
          </button>
          <span className="hidden sm:inline text-neutral-600">|</span>
          <span className="hidden sm:inline">DOSSIER ARCHIVE</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline text-neutral-500">CLEARANCE: LV.03</span>
          <span className="text-white tabular-nums">{clock}</span>
          <span className="ri-chamfer-sm px-2 py-0.5 bg-[var(--ak-accent)] text-black font-bold">
            SYS.NOMINAL
          </span>
        </div>
      </header>

      {/* 3-Tier Responsive HUD Grid */}
      <main className="ak-parallax-hud relative z-10 w-full max-w-[84rem] mx-auto py-4 grid grid-cols-1 sm:grid-cols-6 lg:grid-cols-12 gap-4">
        {/* 01: ABOUT ME */}
        <HudPanel
          code="MOD // 01"
          title="ABOUT ME"
          index="01"
          revealed={revealed}
          delayMs={delayBase + delayStep * 0}
          className="sm:col-span-3 lg:col-span-4"
        >
          <div className="font-display text-2xl font-bold tracking-wider uppercase text-white">
            <ScrambleText text="YOUR NAME" trigger={scrambleTrigger} durationMs={1500} />
          </div>
          <div className="font-mono-tech text-[11px] text-[var(--ak-accent)] mt-1">
            SYSTEMS &amp; SECURITY // PORTFOLIO
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed mt-3">
            Short bio about who you are, what you build, and what roles you are targeting.
          </p>
        </HudPanel>

        {/* 02: RESUME */}
        <HudPanel
          code="MOD // 02"
          title="RESUME"
          index="02"
          revealed={revealed}
          delayMs={delayBase + delayStep * 1}
          className="sm:col-span-3 lg:col-span-5"
        >
          <div className="space-y-3 text-xs">
            <div className="border-l-2 border-[var(--ak-accent)] pl-3">
              <div className="font-semibold text-white">Role Title — Company</div>
              <div className="font-mono-tech text-[10px] text-neutral-500">2025 – PRESENT</div>
              <p className="text-neutral-400 mt-1">Key impact bullet or engineering highlight.</p>
            </div>
            <div className="border-l-2 border-white/25 pl-3">
              <div className="font-semibold text-white">Previous Role — Organization</div>
              <div className="font-mono-tech text-[10px] text-neutral-500">2023 – 2025</div>
              <p className="text-neutral-400 mt-1">Another concise achievement with metrics.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/resume")}
              className="no-print mt-2 inline-block font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[var(--ak-accent)] hover:text-white transition-colors cursor-pointer"
            >
              OPEN FULL DOSSIER ↗
            </button>
          </div>
        </HudPanel>

        {/* 03: SKILLS (Segmented 10-Block Tactical Bars) */}
        <HudPanel
          code="MOD // 03"
          title="SKILLS"
          index="03"
          revealed={revealed}
          delayMs={delayBase + delayStep * 2}
          className="sm:col-span-6 lg:col-span-3"
        >
          <div className="space-y-3 font-mono-tech text-[11px]">
            {SKILLS.map((skill) => (
              <div key={skill.name} className="space-y-1.5">
                <div className="flex justify-between text-neutral-300">
                  <span>{skill.name}</span>
                  <span className="text-[var(--ak-accent)]">{skill.level * 10}%</span>
                </div>
                <div className="grid grid-cols-10 gap-1">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 ${
                        i < skill.level ? "bg-[var(--ak-accent)]" : "bg-white/10"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </HudPanel>

        {/* 04: WRITE-UPS */}
        <HudPanel
          code="MOD // 04"
          title="WRITE-UPS"
          index="04"
          revealed={revealed}
          delayMs={delayBase + delayStep * 3}
          className="sm:col-span-4 lg:col-span-8"
        >
          <WriteupsPanel />
        </HudPanel>

        {/* 05: SYSTEM CONTROLS */}
        <HudPanel
          code="SYS // CTRL"
          title="SYSTEM"
          index="05"
          revealed={revealed}
          delayMs={delayBase + delayStep * 4}
          className="sm:col-span-2 lg:col-span-4"
        >
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print ri-chamfer-sm w-full py-2 font-mono-tech text-xs font-bold uppercase bg-white text-black hover:opacity-90 cursor-pointer"
            >
              EXPORT PDF
            </button>
            <button
              type="button"
              onClick={replayIntro}
              className="no-print ri-chamfer-sm w-full py-2 font-mono-tech text-xs font-bold uppercase bg-[var(--ak-accent)] text-black hover:opacity-90 cursor-pointer"
            >
              REPLAY INTRO ↻
            </button>
          </div>
        </HudPanel>
      </main>

      {/* FULL-SCREEN /resume DOSSIER ROUTE */}
      {isResumeOpen && (
        <div className="ak-overlay-in fixed top-11 bottom-8 left-0 right-0 z-50 overflow-y-auto bg-[#050505] p-6 sm:p-10">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <div className="font-mono-tech text-[10px] tracking-[0.25em] text-[var(--ak-accent)]">
                  PERSONNEL FILE // DOSSIER
                </div>
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-wider uppercase mt-1">
                  RESUME
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print ri-chamfer-sm px-3 py-2 bg-white text-black font-mono-tech text-xs font-bold uppercase hover:opacity-90 cursor-pointer"
                >
                  EXPORT PDF
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="no-print ri-chamfer-sm px-3 py-2 border border-white/20 bg-white/5 hover:border-[var(--ak-accent)] font-mono-tech text-xs uppercase cursor-pointer"
                >
                  ← RETURN TO HUD
                </button>
              </div>
            </div>

            <div className="border border-white/15 bg-[#111111]/90 chamfer-sm p-6 sm:p-8 space-y-6 text-sm text-neutral-300">
              <section className="space-y-3">
                <h2 className="font-display text-lg uppercase tracking-wider text-[var(--ak-accent)] border-b border-white/10 pb-1">
                  EXPERIENCE
                </h2>
                <div className="border-l-2 border-[var(--ak-accent)] pl-4">
                  <div className="font-semibold text-white">Role Title — Company</div>
                  <div className="font-mono-tech text-[11px] text-neutral-500">2025 – PRESENT</div>
                  <p className="text-neutral-400 mt-1">Key impact bullet or engineering highlight.</p>
                </div>
                <div className="border-l-2 border-white/25 pl-4">
                  <div className="font-semibold text-white">Previous Role — Organization</div>
                  <div className="font-mono-tech text-[11px] text-neutral-500">2023 – 2025</div>
                  <p className="text-neutral-400 mt-1">Another concise achievement with metrics.</p>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* PERSISTENT PRTS BOTTOM RAIL (h-8 = 32px) */}
      <footer
        style={{ animationDelay: `${delayBase + delayStep * 4}ms` }}
        className={[
          "no-print fixed bottom-0 left-0 right-0 z-[60] h-8 px-4 sm:px-6 lg:px-8",
          "flex items-center justify-between bg-[#050505] border-t border-white/10",
          "font-mono-tech text-[9px] tracking-[0.2em] uppercase text-neutral-500",
          revealed ? "ak-panel-boot" : "opacity-0 pointer-events-none",
        ].join(" ")}
      >
        <span>DOSSIER // INTERNAL NETWORK</span>
        <span className="hidden sm:inline">NODE: RI-04 // ENCRYPTED LINK</span>
      </footer>
    </div>
  );
}
