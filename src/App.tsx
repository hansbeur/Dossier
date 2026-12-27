import { useCallback, useEffect, useRef, useState } from "react";
import { HudPanel } from "./components/HudPanel";
import { IntroLoader } from "./components/IntroLoader";
import { ScrambleText } from "./components/ScrambleText";
import { useParallax } from "./hooks/useParallax";
import { WriteupsPanel } from "./components/WriteupsPanel";

const BASE_DELAY_MS = 600; // Wait for split curtains to clear
const STEP_MS = 400;       // Delay between each panel

const SKILLS = [
  { name: "TypeScript / React", level: 8 },
  { name: "Python / Bash", level: 8 },
  { name: "Networking", level: 9 },
  { name: "Security Ops", level: 8 },
];

export default function App() {
  const stageRef = useRef<HTMLDivElement>(null);
  useParallax(stageRef, 0.08);

  const [introKey, setIntroKey] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [scrambleTrigger, setScrambleTrigger] = useState(0);
  const [clock, setClock] = useState(() => new Date().toLocaleTimeString("en-GB"));

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString("en-GB"));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleReveal = useCallback(() => {
    setRevealed(true);
    setScrambleTrigger((n) => n + 1);
  }, []);

  const replayIntro = () => {
    setRevealed(false);
    setIntroKey((k) => k + 1);
  };

  return (
    <div
      ref={stageRef}
      className="relative min-h-[100dvh] overflow-x-clip bg-[#050505] text-white px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-col justify-between"
    >
      {/* Parallax Background Grid Layer */}
      <div className="ak-grid-bg ak-parallax-bg fixed inset-0 pointer-events-none" />

      <IntroLoader key={introKey} durationMs={2600} onReveal={handleReveal} />

      {/* PRTS TOP TELEMETRY BAR (Pinned to top edge) */}
      <header
        style={{ animationDelay: `${BASE_DELAY_MS - 150}ms` }}
        className={[
          "relative z-10 w-full flex items-center justify-between border-b border-white/15 pb-2.5",
          "font-mono-tech text-[10px] tracking-[0.18em] uppercase text-neutral-400",
          revealed ? "ak-panel-boot" : "opacity-0",
        ].join(" ")}
      >
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 text-white font-bold">
            <span className="inline-block w-2 h-2 rotate-45 bg-[var(--ak-accent)]" />
            PRTS // TERMINAL
          </span>
          <span className="hidden sm:inline text-neutral-600">|</span>
          <span className="hidden sm:inline">RHODES ISLAND ARCHIVE</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline text-neutral-500">CLEARANCE: LV.03</span>
          <span className="text-white tabular-nums">{clock}</span>
          <span className="ri-chamfer-sm px-2 py-0.5 bg-[var(--ak-accent)] text-black font-bold">
            SYS.NOMINAL
          </span>
        </div>
      </header>

      {/* 3-Tier Responsive HUD Grid (Centered vertically between top & bottom rails) */}
      <main className="ak-parallax-hud relative z-10 w-full max-w-7xl 2xl:max-w-[1440px] mx-auto my-auto py-6 grid grid-cols-1 sm:grid-cols-6 lg:grid-cols-12 gap-4">
        {/* 01: ABOUT ME */}
        <HudPanel
          code="MOD // 01"
          title="ABOUT ME"
          index="01"
          revealed={revealed}
          delayMs={BASE_DELAY_MS + STEP_MS * 0}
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
          delayMs={BASE_DELAY_MS + STEP_MS * 1}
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
          </div>
        </HudPanel>

        {/* 03: SKILLS (Segmented 10-Block Tactical Bars) */}
        <HudPanel
          code="MOD // 03"
          title="SKILLS"
          index="03"
          revealed={revealed}
          delayMs={BASE_DELAY_MS + STEP_MS * 2}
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
          delayMs={BASE_DELAY_MS + STEP_MS * 3}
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
          delayMs={BASE_DELAY_MS + STEP_MS * 4}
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

      {/* PRTS BOTTOM RAIL (Pinned to bottom edge) */}
      <footer
        style={{ animationDelay: `${BASE_DELAY_MS + STEP_MS * 4}ms` }}
        className={[
          "relative z-10 w-full flex items-center justify-between border-t border-white/10 pt-2",
          "font-mono-tech text-[9px] tracking-[0.2em] uppercase text-neutral-600",
          revealed ? "ak-panel-boot" : "opacity-0",
        ].join(" ")}
      >
        <span>RHODES ISLAND // INTERNAL NETWORK</span>
        <span className="hidden sm:inline">NODE: RI-04 // ENCRYPTED LINK</span>
      </footer>
    </div>
  );
}
