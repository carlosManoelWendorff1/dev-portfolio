"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import emailjs from "@emailjs/browser";
import { dict } from "@/i18n/dictionary";
import { useI18n } from "@/components/i18nProvider";
import PsxScreen from "./PsxScreen";

const LINKS = {
  linkedin: "https://www.linkedin.com/in/carloswendorff",
  github: "https://github.com/carlosManoelWendorff1",
};
const EMAILJS = {
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID as string,
  templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID as string,
  publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY as string,
};

const empty = { name: "", email: "", subject: "", message: "" };
const field =
  "w-full border border-[var(--psx-muted)]/40 bg-black/30 px-3 py-2 font-[family-name:var(--font-plex)] text-[var(--psx-text)] outline-none placeholder:text-[var(--psx-muted)]/70 focus:border-[var(--psx-amber)]";

/** Screen 06 of the Penpot file: contact options. Keeps the EmailJS form of the old Contact section. */
export default function PsxContact() {
  const { lang } = useI18n();
  const d = dict[lang].contact;
  const t = dict[lang].psx.contact;
  const f = d.form;

  const options = [
    { label: t.message, desc: f.description, href: null },
    { label: "LINKEDIN", desc: d.cards.linkedin.description, href: LINKS.linkedin },
    { label: "GITHUB", desc: d.cards.github.description, href: LINKS.github },
    { label: t.cv, desc: t.cvDesc, href: t.cvFile },
  ];
  const [sel, setSel] = useState(0);
  const cur = options[sel];

  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = (sel + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length;
    setSel(next);
    document.getElementById(`psx-opt-${next}`)?.focus();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError(f.validationError);
      return;
    }
    setStatus("sending");
    setError("");
    try {
      await emailjs.send(
        EMAILJS.serviceId,
        EMAILJS.templateId,
        {
          from_name: form.name,
          from_email: form.email,
          subject: form.subject || `Mensagem de ${form.name} - Portfólio`,
          message: form.message,
          reply_to: form.email,
          date: new Date().toLocaleDateString("pt-BR"),
          time: new Date().toLocaleTimeString("pt-BR"),
        },
        { publicKey: EMAILJS.publicKey },
      );
      setForm(empty);
      setStatus("sent");
    } catch {
      // the message is still in the form, so the visitor can retry or switch to e-mail
      setError(f.error);
      setStatus("idle");
    }
  };

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => {
    setForm((p) => ({ ...p, [k]: e.target.value }));
    setError("");
  };

  return (
    <PsxScreen kicker={t.kicker} title={t.title} hint={t.hint} focusId={"psx-opt-0"}>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <ul className="psx-osd space-y-2 text-4xl md:text-5xl" onKeyDown={onKey}>
              {options.map((o, i) => {
                const on = i === sel;
                const cls = `flex w-full items-center gap-4 px-3 py-1 text-left outline-none ${
                  on ? "glow bg-[var(--psx-amber)]/12 text-[var(--psx-amber)]" : "opacity-85"
                }`;
                const inner = (
                  <>
                    <span aria-hidden className="psx-blink w-8 shrink-0">{on ? "►" : ""}</span>
                    {o.label}
                  </>
                );
                return (
                  <li key={o.label}>
                    {/* options only select; leaving the site happens from "► ABRIR" in the panel */}
                    <button
                      id={`psx-opt-${i}`}
                      onFocus={() => setSel(i)}
                      onClick={() => {
                        // Safari doesn't focus buttons on click, so select here too; focus the panel after it re-renders
                        setSel(i);
                        requestAnimationFrame(() => document.getElementById(o.href ? "psx-open" : "psx-name")?.focus());
                      }}
                      className={cls}
                    >
                      {inner}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-10 border border-[var(--psx-muted)]/30 bg-black/25 p-5">
              <p className="psx-osd flex items-center gap-3 text-2xl">
                <span aria-hidden className="size-3 rounded-full bg-[#7CFF8A] shadow-[0_0_8px_#7CFF8A]" />
                {t.online}
              </p>
              <p className="mt-2 font-[family-name:var(--font-plex)] text-sm leading-relaxed opacity-80">
                {d.availability}. {d.location.replace("📍 ", "")}
              </p>
            </div>
          </div>

          <div className="border border-[var(--psx-amber)]/50 bg-black/25 p-6" aria-live="polite">
            {sel === 0 ? (
              status === "sent" ? (
                <div className="psx-osd">
                  <p className="glow text-3xl text-[var(--psx-amber)]">{f.successTitle}</p>
                  <p className="mt-2 text-2xl">{f.successMessage}</p>
                  <button onClick={() => setStatus("idle")} className="mt-6 text-2xl hover:text-[var(--psx-amber)]">
                    ► {f.title.toUpperCase()}
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="space-y-4">
                  <p className="psx-osd text-3xl text-[var(--psx-amber)]">{f.title.toUpperCase()}</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="psx-osd block text-xl text-[var(--psx-muted)]">
                      {f.name} {f.required}
                      <input id="psx-name" required value={form.name} onChange={set("name")} placeholder={f.placeholder.name} className={field} />
                    </label>
                    <label className="psx-osd block text-xl text-[var(--psx-muted)]">
                      {f.email} {f.required}
                      <input type="email" required value={form.email} onChange={set("email")} placeholder={f.placeholder.email} className={field} />
                    </label>
                  </div>
                  <label className="psx-osd block text-xl text-[var(--psx-muted)]">
                    {f.subject} {f.optional}
                    <input value={form.subject} onChange={set("subject")} placeholder={f.placeholder.subject} className={field} />
                  </label>
                  <label className="psx-osd block text-xl text-[var(--psx-muted)]">
                    {f.message} {f.required}
                    <textarea required rows={4} value={form.message} onChange={set("message")} placeholder={f.placeholder.message} className={field} />
                  </label>
                  {error && <p className="font-[family-name:var(--font-plex)] text-sm text-[var(--psx-rec)]">{error}</p>}
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="psx-osd bg-[var(--psx-amber)] px-5 py-2 text-2xl text-[var(--psx-bottom)] disabled:opacity-60"
                  >
                    {status === "sending" ? f.sending : `► ${f.sendButton.toUpperCase()}`}
                  </button>
                </form>
              )
            ) : (
              <div>
                <p key={sel} className="psx-type psx-osd glow text-3xl text-[var(--psx-amber)]">{cur.label}</p>
                <p className="mt-3 font-[family-name:var(--font-plex)] leading-relaxed opacity-85">{cur.desc}</p>
                <a
                  id="psx-open"
                  href={cur.href!}
                  target="_blank"
                  rel="noreferrer"
                  className="psx-osd mt-5 inline-block text-2xl outline-none hover:text-[var(--psx-amber)] focus:text-[var(--psx-amber)]"
                >
                  ► {t.open}
                </a>
              </div>
            )}
          </div>
        </div>
      <p className="psx-osd mt-6 text-lg text-[var(--psx-muted)]">{d.copyright.replace("{year}", String(new Date().getFullYear()))}</p>
    </PsxScreen>
  );
}
