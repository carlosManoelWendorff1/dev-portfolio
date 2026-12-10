"use client";

import { useState, type KeyboardEvent } from "react";
import { dict } from "@/i18n/dictionary";
import { useI18n } from "@/components/i18nProvider";
import PsxScreen from "./PsxScreen";

/** Screen 04 of the Penpot file: jobs as game stages, oldest first, current one selected. */
export default function PsxExperience() {
  const { lang } = useI18n();
  const t = dict[lang].psx.experience;
  const stages = [...dict[lang].experience.items].reverse();
  const last = stages.length - 1;
  const [sel, setSel] = useState(last);
  const cur = stages[sel];

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = Math.min(last, Math.max(0, sel + (e.key === "ArrowRight" ? 1 : -1)));
    setSel(next);
    document.getElementById(`psx-stage-${next}`)?.focus();
  };

  return (
    <PsxScreen kicker={t.kicker} title={t.title} hint={t.hint} focusId={`psx-stage-${last}`}>

        {/* stage path */}
        <div role="tablist" aria-label={t.title} onKeyDown={onKey} className="relative mt-8 grid gap-8 md:grid-cols-3">
          <div aria-hidden className="absolute left-5 right-0 top-[3.1rem] hidden h-1 bg-[var(--psx-muted)]/40 md:block" />
          {stages.map((s, i) => {
            const on = i === sel;
            return (
              <button
                key={s.company}
                id={`psx-stage-${i}`}
                role="tab"
                aria-selected={on}
                aria-controls="psx-stage-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setSel(i)}
                className="psx-osd relative self-start text-left outline-none"
              >
                <span className="text-xl text-[var(--psx-muted)] md:text-2xl">
                  {t.phase} {i + 1}
                </span>
                <span
                  aria-hidden
                  className={`my-3 grid size-10 place-items-center border-[3px] text-2xl ${
                    on ? "border-[var(--psx-amber)] bg-[var(--psx-amber)] text-[var(--psx-bottom)]" : "border-[var(--psx-muted)] bg-[var(--psx-top)] text-[var(--psx-muted)]"
                  }`}
                >
                  {i < last && !on ? "✓" : ""}
                </span>
                <span className={`block text-3xl md:text-4xl ${on ? "glow text-[var(--psx-amber)]" : ""}`}>{s.company.toUpperCase()}</span>
                <span className="block text-lg text-[var(--psx-muted)] md:text-xl">
                  {s.period} · {s.duration}
                </span>
              </button>
            );
          })}
        </div>

        {/* stage detail */}
        <div
          id="psx-stage-panel"
          role="tabpanel"
          aria-labelledby={`psx-stage-${sel}`}
          className="mt-6 grid gap-8 border border-[var(--psx-amber)]/50 bg-black/25 p-6 md:grid-cols-[1fr_auto] md:p-8"
        >
          <div>
            <p key={sel} className="psx-type psx-osd text-2xl text-[var(--psx-amber)] md:text-3xl">
              {cur.company.toUpperCase()} · {cur.role.toUpperCase()}
            </p>
            <p className="psx-osd text-lg text-[var(--psx-muted)] md:text-xl">{cur.location}</p>
            <ul className="mt-3 space-y-1 font-[family-name:var(--font-plex)] leading-relaxed opacity-85">
              {cur.responsibilities.map((r) => (
                <li key={r} className="flex gap-3">
                  <span aria-hidden className="text-[var(--psx-amber)]">◆</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div className="md:w-56">
            <p className="psx-osd text-xl text-[var(--psx-muted)]">{t.loot}</p>
            <ul className="psx-osd mt-2 flex flex-wrap gap-x-4 text-2xl">
              {cur.technologies.map((tech) => (
                <li key={tech}>{tech.toUpperCase()}</li>
              ))}
            </ul>
          </div>
        </div>
    </PsxScreen>
  );
}
