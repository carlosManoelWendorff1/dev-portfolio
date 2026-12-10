"use client";

import { dict } from "@/i18n/dictionary";
import { useI18n } from "@/components/i18nProvider";
import PsxScreen from "./PsxScreen";

const AVATAR = "https://avatars.githubusercontent.com/u/116025333?v=4";

/** Screen 05 of the Penpot file: "character status". Everything comes from the dictionary; no invented stats. */
export default function PsxAbout() {
  const { lang } = useI18n();
  const d = dict[lang];
  const t = d.psx.about;
  const job = d.experience.items[0];
  const [quest, training] = d.education.items;

  const rows: [string, string][] = [
    [t.class, d.roleJob],
    [t.base, job.location],
    [t.guild, job.company],
    [t.quest, `${quest.degree} · ${quest.institution.split(" - ")[0]}`],
    [t.training, `${training.degree} · ${training.institution.split(" - ")[0]}`],
  ];

  return (
    <PsxScreen kicker={t.kicker} title={t.title} hint="">

        <div className="mt-8 grid gap-10 md:grid-cols-[14rem_1fr]">
          <figure>
            {/* plain img: tiny remote avatar, shown pixelated on purpose */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={AVATAR}
              alt={t.avatarAlt}
              width={224}
              height={224}
              className="aspect-square w-56 border-2 border-[var(--psx-amber)] [image-rendering:pixelated]"
              style={{ filter: "contrast(1.05) saturate(0.85)" }}
            />
            <figcaption className="psx-osd mt-3 text-2xl">CARLOS M. WENDORFF</figcaption>
          </figure>

          <div>
            <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-[auto_1fr]">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="psx-osd text-2xl text-[var(--psx-muted)]">{k}</dt>
                  <dd className="font-[family-name:var(--font-plex)] text-lg sm:pt-0.5">{v}</dd>
                </div>
              ))}
              <dt className="psx-osd text-2xl text-[var(--psx-muted)]">{t.status}</dt>
              <dd className="font-[family-name:var(--font-plex)] text-lg text-[var(--psx-amber)] sm:pt-0.5">{d.oportunities}</dd>
            </dl>

            <p className="mt-6 max-w-2xl font-[family-name:var(--font-plex)] leading-relaxed opacity-85">{d.desc}</p>

            <p className="psx-osd mt-6 text-2xl text-[var(--psx-amber)]">{t.skills}</p>
            <ul className="mt-3 space-y-2">
              {d.expertise.items.map((s) => (
                <li key={s.title} className="grid gap-x-8 sm:grid-cols-[14rem_1fr]">
                  <span className="psx-osd text-2xl">{s.title.toUpperCase()}</span>
                  <span className="font-[family-name:var(--font-plex)] opacity-80">{s.desc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
    </PsxScreen>
  );
}
