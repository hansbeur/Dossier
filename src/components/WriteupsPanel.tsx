import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { matchPath, useLocation, useNavigate } from "react-router-dom";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { HTB_BOXES, type Difficulty, type HtbBox } from "../data/writeups";

const TIERS: { id: Difficulty; code: string; label: string }[] = [
  { id: "easy", code: "01", label: "EASY" },
  { id: "medium", code: "02", label: "MEDIUM" },
  { id: "hard", code: "03", label: "HARD" },
];

interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function WriteupsPanel() {
  const location = useLocation();
  const navigate = useNavigate();

  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const [activeSection, setActiveSection] = useState<string>("box-info");
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const mainRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Derive activeTier and selectedBox directly from the URL (strictly typed)
  const boxMatch = matchPath("/writeups/:tier/:slug", location.pathname);
  const tierMatch = matchPath("/writeups/:tier", location.pathname);
  const rootMatch = matchPath("/writeups", location.pathname);

  const isWriteupsOpen = Boolean(boxMatch || tierMatch || rootMatch);
  const rawTier = (boxMatch?.params.tier || tierMatch?.params.tier)?.toLowerCase();
  const activeTier: Difficulty | null = isWriteupsOpen
    ? rawTier === "easy" || rawTier === "medium" || rawTier === "hard"
      ? rawTier
      : "easy"
    : null;

  const rawSlug = boxMatch?.params.slug?.toLowerCase();
  const selectedBox: HtbBox | null =
    activeTier && rawSlug
      ? HTB_BOXES[activeTier].find((b) => b.slug === rawSlug) ?? null
      : null;

  const openTier = (tier: Difficulty) => navigate(`/writeups/${tier}`);
  const openBox = (tier: Difficulty, box: HtbBox) =>
    navigate(`/writeups/${tier}/${box.slug}`);
  const backToList = () => {
    if (activeTier) navigate(`/writeups/${activeTier}`);
  };
  const closeOverlay = () => navigate("/");

  useEffect(() => {
    if (!activeTier) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (selectedBox) {
        navigate(`/writeups/${activeTier}`);
      } else {
        navigate("/");
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeTier, selectedBox, navigate]);

  // Build TOC directly from rendered DOM headings (immune to StrictMode & duplicate names)
  useEffect(() => {
    const container = mainRef.current;
    const contentEl = contentRef.current;
    if (!selectedBox || !container || !contentEl) {
      setTocItems([]);
      return;
    }

    container.scrollTo({ top: 0 });
    setActiveSection("box-info");
    setMobileTocOpen(false);

    const headingEls = Array.from(
      contentEl.querySelectorAll<HTMLHeadingElement>("h1, h2, h3")
    );

    const rawItems = headingEls
      .map((el, idx) => {
        const text = (el.textContent || "").trim();
        const id = `toc-sec-${idx}`;
        el.id = id;
        return { id, text, level: Number(el.tagName[1]) };
      })
      .filter((item) => item.text.length > 0);

    const minLevel = rawItems.length
      ? Math.min(...rawItems.map((h) => h.level))
      : 1;

    const items: TocItem[] = [
      { id: "box-info", text: "Box Info", level: 1 },
      ...rawItems.map((h) => ({
        ...h,
        level: Math.max(1, h.level - minLevel + 1),
      })),
    ];

    setTocItems(items);

    const onScroll = () => {
      if (container.scrollTop < 60) {
        setActiveSection("box-info");
        return;
      }
      const containerTop = container.getBoundingClientRect().top;
      let current = "box-info";

      for (const item of items) {
        if (item.id === "box-info") continue;
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - containerTop <= 120) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    return () => container.removeEventListener("scroll", onScroll);
  }, [selectedBox]);

  const jumpToSection = (id: string) => {
    const container = mainRef.current;
    if (!container) return;

    setActiveSection(id);
    setMobileTocOpen(false);

    if (id === "box-info") {
      container.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;

    const targetTop =
      target.getBoundingClientRect().top -
      container.getBoundingClientRect().top +
      container.scrollTop -
      24;

    container.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
  };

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
              className={`ak-taskbar-slide h-full shrink-0 border-r border-white/15 bg-black flex flex-col justify-between transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isReading ? "w-14 sm:w-16" : "w-20 sm:w-56"
                }`}
            >
              <div>
                <div
                  className={`py-5 border-b border-white/15 ${isReading ? "px-0 flex justify-center" : "px-3 sm:px-5"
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

                <nav className="py-3 flex flex-col gap-1" aria-label="Difficulty Taskbar">
                  {TIERS.map((tier) => {
                    const isActive = tier.id === activeTier;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        title={`${tier.label} (${HTB_BOXES[tier.id].length} boxes)`}
                        onClick={() => openTier(tier.id)}
                        className={`relative w-full py-3.5 font-mono-tech text-xs tracking-widest uppercase transition-colors cursor-pointer flex items-center ${isReading
                            ? "justify-center px-0"
                            : "justify-between px-3 sm:px-5 text-left"
                          } ${isActive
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
                              className={`hidden sm:inline text-[10px] px-1.5 py-0.5 ${isActive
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

              <div className="p-2.5 sm:p-3 border-t border-white/15 flex flex-col gap-2">
                {isReading && (
                  <button
                    type="button"
                    title="Back to box list"
                    onClick={backToList}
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
            <main ref={mainRef} className="flex-1 h-full overflow-y-auto p-5 sm:p-8 lg:p-10">
              {!isReading ? (
                /* VIEW A: Full-Screen Box Grid */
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
                          onClick={() => openBox(activeTier, box)}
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
                /* VIEW B: Full-Screen Reader + Terminal Table of Contents */
                <div
                  key={selectedBox.id}
                  className="ak-box-in max-w-6xl mx-auto flex flex-col xl:flex-row items-start gap-8"
                >
                  {/* Mobile / Tablet Collapsible TOC */}
                  <div className="xl:hidden w-full border border-white/15 bg-[#0c0c0c]">
                    <button
                      type="button"
                      onClick={() => setMobileTocOpen((o) => !o)}
                      className="w-full px-4 py-2.5 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.2em] uppercase text-neutral-300 cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rotate-45 bg-[var(--ak-accent)]" />
                        INDEX // {selectedBox.name} ({tocItems.length})
                      </span>
                      <span className="text-[var(--ak-accent)]">
                        {mobileTocOpen ? "−" : "+"}
                      </span>
                    </button>
                    {mobileTocOpen && (
                      <nav className="px-3 pb-3 pt-1 border-t border-white/10 flex flex-col gap-1">
                        {tocItems.map((item, idx) => {
                          const isCurrent = activeSection === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => jumpToSection(item.id)}
                              style={{ paddingLeft: `${(item.level - 1) * 14 + 8}px` }}
                              className={`text-left py-1.5 pr-2 font-mono-tech text-[11px] transition-colors cursor-pointer flex items-center gap-2 ${isCurrent
                                  ? "text-[var(--ak-accent)] font-bold"
                                  : "text-neutral-400 hover:text-white"
                                }`}
                            >
                              <span className="text-[9px] text-neutral-600">
                                {String(idx).padStart(2, "0")}
                              </span>
                              <span className="truncate">{item.text}</span>
                            </button>
                          );
                        })}
                      </nav>
                    )}
                  </div>

                  {/* Main Write-Up Article */}
                  <article className="flex-1 min-w-0 w-full space-y-6">
                    <div
                      id="box-info"
                      className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/15"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={backToList}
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
                                <span className="text-white">
                                  {selectedBox.releaseDate}
                                </span>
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

                    <div
                      ref={contentRef}
                      className="font-writeup border border-white/15 bg-[#111111]/90 chamfer-sm p-6 sm:p-8 space-y-4 text-[15px] text-neutral-300 leading-7 [&_h1]:font-display [&_h1]:text-xl [&_h1]:text-white [&_h1]:uppercase [&_h2]:font-display [&_h2]:text-lg [&_h2]:text-[var(--ak-accent)] [&_h2]:uppercase [&_h2]:pt-4 [&_h2]:border-b [&_h2]:border-white/10 [&_h2]:pb-1 [&_h3]:font-semibold [&_h3]:text-white [&_pre]:p-4 [&_pre]:bg-black [&_pre]:border [&_pre]:border-white/15 [&_pre]:overflow-x-auto [&_pre]:font-code [&_pre]:text-xs [&_pre]:leading-relaxed [&_code]:font-code [&_code]:text-[var(--ak-accent)] [&_pre_code]:text-neutral-200 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_img]:border [&_img]:border-white/15 [&_img]:my-4 [&_img]:max-w-full"
                    >
                      <Markdown remarkPlugins={[remarkGfm]}>
                        {selectedBox.content}
                      </Markdown>
                    </div>

                  </article>

                  {/* Desktop Sticky Terminal Table of Contents */}
                  <aside
                    aria-label="Table of Contents"
                    className="hidden xl:block w-60 shrink-0 sticky top-4 border border-white/15 bg-[#0a0a0a]/95"
                  >
                    <div className="px-3.5 py-2.5 border-b border-white/15 bg-black flex items-center justify-between">
                      <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-white font-bold truncate">
                        HTB: {selectedBox.name}
                      </span>
                      <span className="w-1.5 h-1.5 rotate-45 bg-[var(--ak-accent)] shrink-0" />
                    </div>

                    <div className="px-3.5 pt-2 pb-1 font-mono-tech text-[9px] tracking-[0.22em] uppercase text-neutral-600">
                      TOC // {tocItems.length} NODES
                    </div>

                    <nav className="px-2 pb-3 flex flex-col gap-0.5 max-h-[calc(100dvh-14rem)] overflow-y-auto">
                      {tocItems.map((item, idx) => {
                        const isCurrent = activeSection === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => jumpToSection(item.id)}
                            style={{ paddingLeft: `${(item.level - 1) * 12 + 10}px` }}
                            className={`relative text-left py-1.5 pr-2.5 font-mono-tech text-[11px] transition-colors cursor-pointer flex items-center gap-2 ${isCurrent
                                ? "bg-white/[0.07] text-white font-bold"
                                : "text-neutral-500 hover:text-neutral-200 hover:bg-white/[0.03]"
                              }`}
                          >
                            {isCurrent && (
                              <span className="absolute left-0 top-1 bottom-1 w-[2px] bg-[var(--ak-accent)]" />
                            )}
                            <span
                              className={`text-[9px] tabular-nums shrink-0 ${isCurrent ? "text-[var(--ak-accent)]" : "text-neutral-600"
                                }`}
                            >
                              {String(idx).padStart(2, "0")}
                            </span>
                            <span className="truncate">{item.text}</span>
                          </button>
                        );
                      })}
                    </nav>
                  </aside>
                </div>
              )}
            </main>
          </div>,
          document.body
        )}
    </>
  );
}
