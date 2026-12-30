import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { HTB_BOXES, type Difficulty, type HtbBox } from "../data/writeups";

const TIERS: { id: Difficulty; code: string; label: string }[] = [
  { id: "easy", code: "01", label: "EASY" },
  { id: "medium", code: "02", label: "MEDIUM" },
  { id: "hard", code: "03", label: "HARD" },
];

export function WriteupsPanel() {
  const [activeTier, setActiveTier] = useState<Difficulty | null>(null);
  const [selectedBox, setSelectedBox] = useState<HtbBox | null>(null);

  const openTier = (tier: Difficulty) => {
    setActiveTier(tier);
    setSelectedBox(null);
  };

  const closeOverlay = () => {
    setActiveTier(null);
    setSelectedBox(null);
  };

  useEffect(() => {
    if (!activeTier) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (selectedBox) {
        setSelectedBox(null);
      } else {
        closeOverlay();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeTier, selectedBox]);

  const boxes = activeTier ? HTB_BOXES[activeTier] : [];
  const isReading = selectedBox !== null;

  return (
    <>
      {/* 3-Card Difficulty Picker inside MOD // 04 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {TIERS.map((tier) => (
          <button
            key={tier.id}
            type="button"
            onClick={() => openTier(tier.id)}
            className="group text-left p-4 border border-white/15 bg-black/50 chamfer-sm hover:border-[var(--ak-accent)] transition-all cursor-pointer flex flex-col justify-between min-h-[112px]"
          >
            <div className="flex items-center justify-between font-mono-tech text-[10px] text-neutral-500">
              <span>TIER // {tier.code}</span>
              <span className="text-[var(--ak-accent)]">
                {HTB_BOXES[tier.id].length} BOXES
              </span>
            </div>
            <div className="mt-4">
              <div className="font-display font-bold text-xl tracking-[0.18em] text-white group-hover:text-[var(--ak-accent)] transition-colors">
                {tier.label}
              </div>
              <div className="font-mono-tech text-[10px] text-neutral-500 mt-1">
                LAUNCH ARCHIVE ↗
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Full-Screen Workspace + Auto-Minimizing Left Taskbar */}
      {activeTier &&
        createPortal(
          <div className="ak-overlay-in fixed top-11 bottom-8 left-0 right-0 z-50 flex bg-[#050505] text-white">
            {/* Windows-Style Docked Left Taskbar (minimizes when reading a box) */}
            <aside
              className={`ak-taskbar-slide h-full shrink-0 border-r border-white/15 bg-black flex flex-col justify-between transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isReading ? "w-14 sm:w-16" : "w-20 sm:w-56"
              }`}
            >
              <div>
                {/* Taskbar Header */}
                <div
                  className={`py-5 border-b border-white/15 ${
                    isReading ? "px-0 flex justify-center" : "px-3 sm:px-5"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-[var(--ak-accent)] shrink-0" />
                    {!isReading && (
                      <span className="hidden sm:inline font-display font-bold text-sm tracking-[0.2em] uppercase whitespace-nowrap">
                        HTB // ARCHIVE
                      </span>
                    )}
                  </div>
                  {!isReading && (
                    <div className="hidden sm:block font-mono-tech text-[10px] text-neutral-500 mt-1 whitespace-nowrap">
                      WRITE-UP TERMINAL
                    </div>
                  )}
                </div>

                {/* Difficulty Taskbar Items */}
                <nav className="py-3 flex flex-col gap-1" aria-label="Difficulty Taskbar">
                  {TIERS.map((tier) => {
                    const isActive = tier.id === activeTier;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        title={`${tier.label} (${HTB_BOXES[tier.id].length} boxes)`}
                        onClick={() => openTier(tier.id)}
                        className={`relative w-full py-3.5 font-mono-tech text-xs tracking-widest uppercase transition-colors cursor-pointer flex items-center ${
                          isReading
                            ? "justify-center px-0"
                            : "justify-between px-3 sm:px-5 text-left"
                        } ${
                          isActive
                            ? "bg-white/[0.07] text-white font-bold"
                            : "text-neutral-500 hover:bg-white/[0.03] hover:text-neutral-200"
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[var(--ak-accent)]" />
                        )}

                        {isReading ? (
                          <span>{tier.code}</span>
                        ) : (
                          <>
                            <span className="truncate">
                              <span className="sm:hidden">{tier.code}</span>
                              <span className="hidden sm:inline">{tier.label}</span>
                            </span>
                            <span
                              className={`hidden sm:inline text-[10px] px-1.5 py-0.5 ${
                                isActive
                                  ? "bg-[var(--ak-accent)] text-black font-bold"
                                  : "bg-white/5 text-neutral-500"
                              }`}
                            >
                              {HTB_BOXES[tier.id].length}
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom Taskbar Controls */}
              <div className="p-2.5 sm:p-3 border-t border-white/15 flex flex-col gap-2">
                {isReading && (
                  <button
                    type="button"
                    title="Back to box list"
                    onClick={() => setSelectedBox(null)}
                    className="w-full py-2 chamfer-sm border border-white/20 bg-white/5 hover:border-[var(--ak-accent)] hover:text-[var(--ak-accent)] font-mono-tech text-xs font-bold transition-colors cursor-pointer"
                  >
                    ☰
                  </button>
                )}
                <button
                  type="button"
                  title="Return to HUD"
                  onClick={closeOverlay}
                  className="w-full py-2.5 px-2 chamfer-sm border border-white/20 bg-white/5 hover:border-[var(--ak-accent)] hover:text-[var(--ak-accent)] font-mono-tech text-[10px] sm:text-xs font-bold tracking-widest uppercase transition-colors cursor-pointer"
                >
                  {isReading ? (
                    "✕"
                  ) : (
                    <>
                      <span className="sm:hidden">✕</span>
                      <span className="hidden sm:inline">← RETURN TO HUD</span>
                    </>
                  )}
                </button>
              </div>
            </aside>

            {/* Full-Screen Main Area */}
            <main className="flex-1 h-full overflow-y-auto p-5 sm:p-8 lg:p-10">
              {!isReading ? (
                /* VIEW A: Full-Screen Box Grid for Selected Difficulty */
                <div key={activeTier} className="max-w-6xl mx-auto">
                  <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-white/15">
                    <div>
                      <div className="font-mono-tech text-[10px] tracking-[0.25em] uppercase text-[var(--ak-accent)]">
                        HACK THE BOX // {activeTier.toUpperCase()} TIER
                      </div>
                      <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-widest uppercase mt-1">
                        {activeTier} WRITE-UPS
                      </h2>
                    </div>
                    <div className="font-mono-tech text-[11px] text-neutral-500">
                      {boxes.length} MACHINES INDEXED • [ESC] EXIT
                    </div>
                  </div>

                  {boxes.length === 0 ? (
                    <div className="mt-8 p-6 border border-white/15 bg-[#111111]/80 font-mono-tech text-xs text-neutral-400">
                      No `.md` files found in{" "}
                      <span className="text-white">
                        src/content/writeups/{activeTier}/
                      </span>{" "}
                      yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                      {boxes.map((box, idx) => (
                        <button
                          key={box.id}
                          type="button"
                          onClick={() => setSelectedBox(box)}
                          style={{ animationDelay: `${idx * 70}ms` }}
                          className="ak-box-in group text-left p-5 border border-white/15 bg-[#111111]/90 chamfer-sm hover:border-[var(--ak-accent)] transition-colors cursor-pointer flex flex-col justify-between min-h-[150px]"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display font-bold text-lg tracking-wider text-white group-hover:text-[var(--ak-accent)] transition-colors">
                                {box.name}
                              </span>
                              <span className="font-mono-tech text-[10px] px-2 py-0.5 bg-white/10 text-white uppercase">
                                {box.os}
                              </span>
                            </div>
                            {box.summary && (
                              <p className="text-xs text-neutral-400 mt-2 line-clamp-2 leading-relaxed">
                                {box.summary}
                              </p>
                            )}
                            {(box.releaseDate || box.publishDate) && (
                              <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2 font-mono-tech text-[9px] tracking-wider uppercase text-neutral-500">
                                {box.releaseDate && <span>REL: {box.releaseDate}</span>}
                                {box.publishDate && (
                                  <span className="text-neutral-400">
                                    PUB: {box.publishDate}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-white/10">
                            <div className="flex flex-wrap gap-1.5">
                              {box.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="font-mono-tech text-[9px] px-1.5 py-0.5 border border-white/15 text-neutral-400 uppercase"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <span className="font-mono-tech text-[10px] text-[var(--ak-accent)]">
                              READ →
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* VIEW B: Full-Screen Distraction-Free Write-Up Reader */
                <article
                  key={selectedBox.id}
                  className="ak-box-in max-w-4xl mx-auto space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/15">
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedBox(null)}
                        className="font-mono-tech text-[10px] tracking-[0.22em] uppercase text-neutral-400 hover:text-[var(--ak-accent)] transition-colors cursor-pointer mb-2 inline-block"
                      >
                        ← ALL {activeTier.toUpperCase()} BOXES
                      </button>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-wider uppercase text-white">
                          {selectedBox.name}
                        </h2>
                        <span className="font-mono-tech text-[10px] px-2 py-0.5 bg-[var(--ak-accent)] text-black font-bold uppercase">
                          {selectedBox.os}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {selectedBox.tags.map((tag) => (
                          <span
                            key={tag}
                            className="font-mono-tech text-[10px] px-2 py-0.5 border border-white/15 text-neutral-400 uppercase"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {(selectedBox.releaseDate || selectedBox.publishDate) && (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 font-mono-tech text-[10px] tracking-[0.16em] uppercase text-neutral-400">
                          {selectedBox.releaseDate && (
                            <span>
                              BOX RELEASED:{" "}
                              <span className="text-white">{selectedBox.releaseDate}</span>
                            </span>
                          )}
                          {selectedBox.releaseDate && selectedBox.publishDate && (
                            <span className="text-white/20">|</span>
                          )}
                          {selectedBox.publishDate && (
                            <span>
                              PUBLISHED:{" "}
                              <span className="text-[var(--ak-accent)]">
                                {selectedBox.publishDate}
                              </span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="font-mono-tech text-[10px] text-neutral-500">
                      [ESC] BACK TO LIST
                    </div>
                  </div>

                  {selectedBox.summary && (
                    <p className="text-sm text-neutral-300 border-l-2 border-[var(--ak-accent)] pl-4 py-1 bg-white/[0.02]">
                      {selectedBox.summary}
                    </p>
                  )}

                  <div className="border border-white/15 bg-[#111111]/90 chamfer-sm p-6 sm:p-8 space-y-4 text-sm text-neutral-300 leading-relaxed [&_h1]:font-display [&_h1]:text-xl [&_h1]:text-white [&_h1]:uppercase [&_h2]:font-display [&_h2]:text-lg [&_h2]:text-[var(--ak-accent)] [&_h2]:uppercase [&_h2]:pt-4 [&_h2]:border-b [&_h2]:border-white/10 [&_h2]:pb-1 [&_h3]:font-semibold [&_h3]:text-white [&_pre]:p-4 [&_pre]:bg-black [&_pre]:border [&_pre]:border-white/15 [&_pre]:overflow-x-auto [&_pre]:font-mono-tech [&_pre]:text-xs [&_code]:font-mono-tech [&_code]:text-[var(--ak-accent)] [&_pre_code]:text-neutral-200 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_img]:border [&_img]:border-white/15 [&_img]:my-4 [&_img]:max-w-full">
                    <Markdown remarkPlugins={[remarkGfm]}>
                      {selectedBox.content}
                    </Markdown>
                  </div>
                </article>
              )}
            </main>
          </div>,
          document.body
        )}
    </>
  );
}
