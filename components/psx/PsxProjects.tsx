"use client";

import { useState, type KeyboardEvent } from "react";
import { dict } from "@/i18n/dictionary";
import { useI18n } from "@/components/i18nProvider";
import PsxScreen from "./PsxScreen";
import type { Save } from "@/lib/github";

/** Screen 03 of the Penpot file: projects as memory-card saves. `saves` = pinned GitHub repos, or null → dictionary fallback. */
const SHORT: Record<string, string> = { TypeScript: "TS", JavaScript: "JS", Python: "PY", Kotlin: "KT" };
const badge = (s: Save) => (s.language ? (SHORT[s.language] ?? s.language.slice(0, 4)) : s.name.slice(0, 3)).toUpperCase();

export default function PsxProjects({ saves }: { saves: Save[] | null }) {
  const { lang } = useI18n();
  const t = dict[lang].psx.projects;
  const list: Save[] =
    saves ??
    dict[lang].work.items.map((p) => ({
      name: p.title,
      description: p.type,
      url: p.link,
      language: null,
      stars: 0,
      blocks: 1,
    }));
  const [sel, setSel] = useState(0);
  const cur = list[sel];

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = (sel + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length;
    setSel(next);
    document.getElementById(`psx-save-${next}`)?.focus();
  };

  return (
    <PsxScreen kicker={t.kicker} title={t.title} hint={t.hint} focusId={"psx-save-0"}>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <ul className="space-y-5" onKeyDown={onKey}>
            {list.map((s, i) => {
              const on = i === sel;
              return (
                <li key={s.url}>
                  {/* saves only select; leaving the site happens from "► ABRIR NO GITHUB" in the panel */}
                  <button
                    id={`psx-save-${i}`}
                    onClick={() => {
                      setSel(i);
                      requestAnimationFrame(() => document.getElementById("psx-repo-open")?.focus());
                    }}
                    onMouseEnter={() => setSel(i)}
                    onFocus={() => setSel(i)}
                    className={`flex w-full items-center gap-5 border-2 p-5 text-left outline-none transition-colors ${
                      on ? "border-[var(--psx-amber)] bg-[var(--psx-amber)]/10" : "border-[var(--psx-muted)]/35 bg-white/[0.03]"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`psx-title grid size-16 shrink-0 place-items-center text-2xl text-[var(--psx-bottom)] ${
                        on ? "bg-[var(--psx-amber)]" : "bg-[var(--psx-muted)]/50"
                      }`}
                    >
                      {badge(s)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`psx-osd block truncate text-3xl md:text-4xl ${on ? "glow text-[var(--psx-amber)]" : ""}`}>
                        {s.name.toUpperCase()}
                      </span>
                      <span className="block truncate font-[family-name:var(--font-plex)] opacity-70">
                        {s.description || t.noDesc}
                      </span>
                    </span>
                    <span className="psx-osd shrink-0 self-start text-xl text-[var(--psx-muted)]">
                      {s.blocks} {t.blocks}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <aside className="self-start border border-[var(--psx-muted)]/30 bg-black/25 p-6" aria-live="polite">
            <p key={sel} className="psx-type psx-osd glow text-3xl text-[var(--psx-amber)]">{cur.name.toUpperCase()}</p>
            <p className="mt-3 font-[family-name:var(--font-plex)] leading-relaxed opacity-85">{cur.description || t.noDesc}</p>
            <p className="psx-osd mt-5 text-2xl text-[var(--psx-muted)]">
              {[cur.language, cur.stars ? `★ ${cur.stars} ${t.stars}` : null].filter(Boolean).join(" · ")}
            </p>
            <a
              id="psx-repo-open"
              href={cur.url}
              target="_blank"
              rel="noreferrer"
              className="psx-osd mt-4 inline-block text-2xl outline-none hover:text-[var(--psx-amber)] focus:text-[var(--psx-amber)]"
            >
              ► {t.open}
            </a>
          </aside>
        </div>
    </PsxScreen>
  );
}
