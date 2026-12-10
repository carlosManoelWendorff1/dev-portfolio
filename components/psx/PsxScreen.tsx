"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { dict } from "@/i18n/dictionary";
import { useI18n } from "@/components/i18nProvider";
import { escHandled } from "./PsxLeaveDialog";

export type Screen = "menu" | "projects" | "experience" | "about" | "contact";
export const SCREENS: Screen[] = ["menu", "projects", "experience", "about", "contact"];

export const NavContext = createContext<{ go: (s: Screen) => void; startedAt: number }>({
  go: () => {},
  startedAt: 0,
});
export const useNav = () => useContext(NavContext);

/** Text whose letters wobble independently (PSX feel). Screen readers get the plain text once. */
export function Wobble({ text }: { text: string }) {
  let i = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      {/* letters grouped per word so lines still wrap between words, never inside one */}
      <span aria-hidden>
        {text.split(/(\s+)/).map((word, w) =>
          /^\s+$/.test(word) ? (
            word
          ) : (
            <span key={w} className="whitespace-nowrap">
              {[...word].map((c) => (
                <span key={i} className="psx-letter" style={{ "--i": i++ } as React.CSSProperties}>
                  {c}
                </span>
              ))}
            </span>
          ),
        )}
      </span>
    </>
  );
}

/** VHS on-screen display: PLAY, language switch, REC + running tape counter. */
function Osd() {
  const { lang, setLang } = useI18n();
  const { startedAt } = useNav();
  const [now, setNow] = useState(startedAt);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    // first tick right away so the counter doesn't flash 0:00:00 when a screen mounts
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);
  const s = Math.max(0, Math.floor((now - startedAt) / 1000));
  const counter = `SP ${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="psx-osd flex items-start justify-between gap-4 text-2xl md:text-3xl">
      <span className="glow">PLAY ►</span>
      <div className="flex items-start gap-6">
        <div role="group" aria-label="Idioma / Language" className="flex gap-1 text-xl md:text-2xl">
          {(["pt", "en"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`px-2 ${lang === l ? "bg-[var(--psx-amber)] text-[var(--psx-bottom)]" : "text-[var(--psx-muted)] hover:text-[var(--psx-text)]"}`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <span className="text-right">
          <span className="psx-rec text-[var(--psx-rec)]">● REC</span>
          <br />
          <span className="text-xl opacity-70 md:text-2xl" aria-hidden>
            {counter}
          </span>
        </span>
      </div>
    </div>
  );
}

/**
 * One full-viewport "TV screen". Only one is mounted at a time; the page itself never scrolls.
 * Content that doesn't fit (small phones) scrolls inside the body area only.
 * Sub-screens get ESC / the footer button to return to the menu.
 */
export default function PsxScreen({
  kicker,
  title,
  hint,
  focusId,
  back = true,
  children,
}: {
  kicker?: string;
  title?: string;
  hint: string;
  focusId?: string;
  back?: boolean;
  children: ReactNode;
}) {
  const { lang } = useI18n();
  const { go } = useNav();
  const backLabel = dict[lang].psx.back;

  useEffect(() => {
    if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });
  }, [focusId]);

  useEffect(() => {
    if (!back) return;
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      // ESC inside the "leave?" dialog only closes the dialog
      if (e.key === "Escape" && !typing && !escHandled.has(e)) go("menu");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, go]);

  return (
    <section className="psx-screen crt relative flex h-full flex-col px-6 py-5 md:px-16 md:py-6">
      <Osd />

      <div className="psx-scroll min-h-0 flex-1 overflow-y-auto py-4">
        <div className="mx-auto w-full max-w-6xl">
          {kicker && <p className="psx-osd text-xl tracking-[0.25em] text-[var(--psx-muted)] md:text-2xl">{kicker}</p>}
          {title && (
            <h2 className="psx-title glow mt-1 text-5xl md:text-7xl">
              <Wobble text={title} />
            </h2>
          )}
          {children}
        </div>
      </div>

      <footer className="psx-osd flex flex-wrap items-center gap-x-10 gap-y-1 text-lg tracking-wider text-[var(--psx-muted)] md:text-2xl">
        {back && (
          <button onClick={() => go("menu")} className="hover:text-[var(--psx-text)]">
            {backLabel}
          </button>
        )}
        <span>{hint}</span>
      </footer>
    </section>
  );
}
