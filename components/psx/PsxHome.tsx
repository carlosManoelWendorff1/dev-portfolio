"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { dict } from "@/i18n/dictionary";
import { useI18n } from "@/components/i18nProvider";
import type { Save } from "@/lib/github";
import { NavContext, SCREENS, type Screen } from "./PsxScreen";
import PsxMenu from "./PsxMenu";
import PsxProjects from "./PsxProjects";
import PsxExperience from "./PsxExperience";
import PsxAbout from "./PsxAbout";
import PsxContact from "./PsxContact";
import PsxLeaveDialog from "./PsxLeaveDialog";

const IntroScene = dynamic(() => import("./IntroScene"), { ssr: false });

// intro → zoom (walk + lean in) → tv (site lives on the 3D screen); "flat" = plain full-screen site, no 3D
type Phase = "check" | "intro" | "zoom" | "tv" | "flat";

// the site's own size inside the TV (4:3 like the screen); it is scaled onto the screen every frame
const SITE_W = 1152;
const SITE_H = 864;

const fromHash = (): Screen => {
  const h = window.location.hash.slice(1) as Screen;
  return SCREENS.includes(h) ? h : "menu";
};

/**
 * The whole site is one "TV": 3D room on desktop → click → walk up and lean in → the site runs on the TV screen,
 * and the room stays around it. One screen at a time, each with its own #hash (back/forward and shared links work).
 * Phones, reduced-motion and deep links get the plain full-screen site.
 */
export default function PsxHome({ saves }: { saves: Save[] | null }) {
  const { lang } = useI18n();
  const t = dict[lang].psx;
  const [phase, setPhase] = useState<Phase>("check");
  const [screen, setScreen] = useState<Screen>("menu");
  const [startedAt] = useState(() => Date.now());

  // CRT "power off" on the current screen, then swap; the new screen plays the power-on (psx-enter)
  const [leaving, setLeaving] = useState(false);
  const switchTo = useCallback((s: Screen) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setScreen(s);
    setLeaving(true);
    window.setTimeout(() => {
      setScreen(s);
      setLeaving(false);
    }, 260);
  }, []);

  const go = useCallback(
    (s: Screen) => {
      history.pushState(null, "", s === "menu" ? window.location.pathname : `#${s}`);
      switchTo(s);
    },
    [switchTo],
  );

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const deep = fromHash();
    // media queries and the hash only exist on the client; reading them here avoids a hydration mismatch
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScreen(deep);
    setPhase(small || rm || deep !== "menu" ? "flat" : "intro");
    const onPop = () => switchTo(fromHash());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [switchTo]);

  const siteRef = useRef<HTMLDivElement>(null);
  // called every frame by the 3D scene; writes the DOM directly instead of re-rendering React
  const onProject = useCallback((transform: string) => {
    if (siteRef.current) siteRef.current.style.transform = transform;
  }, []);
  const [jumped, setJumped] = useState(false);
  const skip = useCallback(() => {
    setJumped(true);
    setPhase("tv");
  }, []);
  const pick = useCallback(() => setPhase((p) => (p === "intro" ? "zoom" : p)), []);
  const zoomDone = useCallback(() => setPhase("tv"), []);

  // the screen mesh may have set a pointer cursor; the site covers it now
  useEffect(() => {
    if (phase === "tv") document.body.style.cursor = "";
  }, [phase]);

  useEffect(() => {
    if (phase !== "intro" && phase !== "zoom") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pick();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, skip, pick]);

  const in3d = phase === "intro" || phase === "zoom" || phase === "tv";
  const site = (
    <div key={screen} className={`h-full ${leaving ? "psx-exit" : "psx-enter"}`}>
      {screen === "menu" && <PsxMenu active={phase === "flat" || phase === "tv"} />}
      {screen === "projects" && <PsxProjects saves={saves} />}
      {screen === "experience" && <PsxExperience />}
      {screen === "about" && <PsxAbout />}
      {screen === "contact" && <PsxContact />}
    </div>
  );

  return (
    <NavContext.Provider value={{ go, startedAt }}>
      {phase === "flat" && <div className="h-dvh">{site}</div>}

      {in3d && (
        <>
          <div className="fixed inset-0 z-0 bg-[#05070D]" role={phase === "tv" ? undefined : "dialog"} aria-label={t.introLabel}>
            <IntroScene
              zooming={phase !== "intro"}
              jump={jumped}
              on={phase !== "intro"}
              site={{ w: SITE_W, h: SITE_H, onProject }}
              onPick={pick}
              onZoomDone={zoomDone}
            />
          </div>
          {/* the site itself, pinned onto the TV screen by IntroScene. It mounts the moment the TV is switched on
              (its screen plays the CRT power-on), and stays inert until the camera has arrived */}
          <div
            ref={siteRef}
            inert={phase !== "tv"}
            style={{ width: SITE_W, height: SITE_H, transformOrigin: "0 0" }}
            className={`fixed top-0 left-0 z-10 overflow-hidden rounded-[10px] ${phase === "intro" ? "" : "bg-black"}`}
          >
            {phase !== "intro" && site}
          </div>
          {phase === "intro" && (
            <div className="psx-osd pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between p-8 text-2xl text-[var(--psx-muted)]">
              <span className="w-48" />
              <span className="glow animate-pulse text-3xl text-[var(--psx-amber)]">{t.clickTv}</span>
              <button onClick={skip} className="pointer-events-auto w-48 text-right hover:text-[var(--psx-text)]">
                {t.skip}
              </button>
            </div>
          )}
        </>
      )}

      <PsxLeaveDialog />
    </NavContext.Provider>
  );
}
