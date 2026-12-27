import { useEffect, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_#[]";

interface ScrambleTextProps {
  text: string;
  trigger: number;
  durationMs?: number;
  className?: string;
}

export function ScrambleText({
  text,
  trigger,
  durationMs = 1500,
  className = "",
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (trigger === 0) return;

    let rafId = 0;
    const start = performance.now();
    let lastFrame = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);

      if (now - lastFrame >= 40 || progress >= 1) {
        lastFrame = now;
        const locked = Math.floor(progress * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          out +=
            ch === " " || i < locked
              ? ch
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        setDisplay(out);
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [text, trigger, durationMs]);

  return <span className={className}>{display}</span>;
}
