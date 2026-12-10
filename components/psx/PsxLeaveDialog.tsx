"use client";

import { useEffect, useState } from "react";
import { dict } from "@/i18n/dictionary";
import { useI18n } from "@/components/i18nProvider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/** ESC keydowns the dialog already handled, so screens don't also treat them as "back to menu". */
export const escHandled = new WeakSet<Event>();

/**
 * Asks before leaving: catches every click on a link that opens a new tab (repos, LinkedIn, GitHub, CV)
 * in one place, so new screens get it for free.
 */
export default function PsxLeaveDialog() {
  const { lang } = useI18n();
  const t = dict[lang].psx.leave;
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[target=_blank]") as HTMLAnchorElement | null;
      if (!a) return;
      e.preventDefault();
      setHref(a.href);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  const shown = href ? href.replace(/^https?:\/\//, "") : "";

  return (
    <AlertDialog open={href !== null} onOpenChange={(o) => !o && setHref(null)}>
      <AlertDialogContent
        onEscapeKeyDown={(e) => escHandled.add(e)}
        className="psx-screen crt psx-enter max-w-md rounded-none border-2 border-[var(--psx-amber)] p-6 ring-0 sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="psx-osd glow text-3xl font-normal text-[var(--psx-amber)]">{t.title}</AlertDialogTitle>
          <AlertDialogDescription className="font-[family-name:var(--font-plex)] text-base text-[var(--psx-text)]/85">
            {t.body}
            <span className="mt-2 block break-all text-[var(--psx-muted)]">{shown}</span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="psx-osd mx-0 mb-0 rounded-none border-0 bg-transparent p-0 text-2xl">
          <AlertDialogCancel className="h-auto rounded-none border-[var(--psx-muted)]/50 bg-transparent px-4 py-1 font-[family-name:var(--font-vt323)] text-2xl! text-[color:var(--psx-text)] hover:bg-white/5">
            {t.no}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={() => href && window.open(href, "_blank", "noopener,noreferrer")}
            className="h-auto rounded-none bg-[color:var(--psx-amber)]! px-4 py-1 font-[family-name:var(--font-vt323)] text-2xl! text-[color:var(--psx-bottom)]! hover:bg-[color:var(--psx-amber)]/90!"
          >
            {t.yes}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
