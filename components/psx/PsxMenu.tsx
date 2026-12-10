"use client";

import { useEffect, useState } from "react";
import { dict } from "@/i18n/dictionary";
import { useI18n } from "@/components/i18nProvider";
import PsxScreen, { useNav, Wobble, type Screen } from "./PsxScreen";
import PsxDemo from "./PsxDemo";

/** Screen 02 of the Penpot file: the main menu. ↑↓ moves, Enter/click opens a screen. */
export default function PsxMenu({ active }: { active: boolean }) {
  const { lang } = useI18n();
  const { go } = useNav();
  const t = dict[lang].psx;
  const [sel, setSel] = useState(0);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const n = t.menu.length;
      setSel((s) => (s + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, t.menu.length]);

  useEffect(() => {
    if (active) document.getElementById(`psx-item-${sel}`)?.focus({ preventScroll: true });
  }, [active, sel]);

  const item = t.menu[sel];

  return (
    <PsxScreen hint={t.hint} back={false}>
      <div className="grid gap-10 pt-[6vh] md:grid-cols-[1fr_1px_1fr] md:gap-12">
        <div>
          <p className="psx-osd text-xl tracking-[0.25em] text-[var(--psx-muted)] md:text-2xl">CARLOS MANOEL WENDORFF</p>
          <h1 className="psx-title glow mt-2 text-6xl leading-[0.85] md:text-8xl">
            <Wobble text={t.title} />
          </h1>

          <nav aria-label="Menu" className="mt-10">
            <ul className="psx-osd space-y-2 text-4xl md:text-5xl">
              {t.menu.map((m, i) => (
                <li key={m.screen}>
                  <button
                    id={`psx-item-${i}`}
                    onClick={() => go(m.screen as Screen)}
                    onMouseEnter={() => setSel(i)}
                    onFocus={() => setSel(i)}
                    className={`flex w-full items-center gap-4 px-3 py-1 text-left outline-none ${
                      i === sel ? "glow bg-[var(--psx-amber)]/12 text-[var(--psx-amber)]" : "opacity-85"
                    }`}
                  >
                    <span aria-hidden className="psx-blink w-8 shrink-0">{i === sel ? "►" : ""}</span>
                    {i === sel ? <Wobble text={m.label} /> : m.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="hidden bg-[var(--psx-muted)]/40 md:block" />

        <div className="flex flex-col justify-between gap-8 md:pb-2">
          <PsxDemo label={t.demoLabel} running={active} />
          <div aria-live="polite">
            <p key={sel} className="psx-type psx-osd text-2xl text-[var(--psx-amber)] md:text-3xl">{item.kicker}</p>
            <p className="mt-3 max-w-md font-[family-name:var(--font-plex)] text-lg leading-relaxed opacity-85">{item.desc}</p>
          </div>
        </div>
      </div>
    </PsxScreen>
  );
}
