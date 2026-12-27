"use client";

import { FormEvent, useRef, useState } from "react";
import { Check, Clock3, Mail, MapPin, Phone, Send } from "lucide-react";

import { useOffer } from "./OfferSelection";
import { serviceNames, frequencies, validateQuote, type FieldErrors } from "./quote";

const contacts = [
  [Phone, "Dejan Simijonovic", "+43 676 550 1395", "tel:+436765501395"],
  [Phone, "Sladjana Mitrovic", "+43 660 363 9235", "tel:+436603639235"],
  [Mail, "E-Mail", "office@reinlux.at", "mailto:office@reinlux.at"],
  [MapPin, "Adresse", "Hlawkagasse 10/4/43, 1100 Wien", "https://www.google.com/maps/search/?api=1&query=Hlawkagasse+10%2F4%2F43+1100+Wien"],
] as const;

export default function Contact() {
  const offer = useOffer();
  const [summary, setSummary] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const startedAtRef = useRef<number | null>(null);

  function markFormStarted() {
    if (startedAtRef.current === null) startedAtRef.current = Date.now();
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;

    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    const payload = { ...Object.fromEntries(form.entries()), services: form.getAll("services") };
    const nextErrors = validateQuote(payload);

    setErrors(nextErrors);
    setSummary("");
    setStatusMessage("");
    if (Object.keys(nextErrors).length > 0) {
      setState("error");
      const firstKey = Object.keys(nextErrors)[0];
      const firstInvalid = firstKey ? formElement.elements.namedItem(firstKey) : null;
      if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
      return;
    }

    setState("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, startedAt: startedAtRef.current ?? Date.now() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data?.fieldErrors) {
          setErrors(data.fieldErrors);
          const firstKey = Object.keys(data.fieldErrors)[0];
          const firstInvalid = firstKey ? formElement.elements.namedItem(firstKey) : null;
          if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
        }
        throw new Error(response.status === 429 ? data?.error : response.status === 400 && !data?.fieldErrors
          ? "Bitte prüfen Sie Ihre Angaben und versuchen Sie es in wenigen Sekunden erneut."
          : "Ihre Anfrage konnte nicht gesendet werden. Bitte prüfen Sie Ihre Angaben oder kontaktieren Sie uns telefonisch.");
      }
      setState("success");
      if (data.preview) {
        setSummary(data.preview);
        setErrors({});
        setStatusMessage("Anfrage geprüft. Diese Vorschau wurde nicht versendet.");
        return;
      }
      setStatusMessage("Vielen Dank. Ihre Anfrage wurde erfolgreich gesendet.");
      offer.reset();
      setErrors({});
      formElement.reset();
      startedAtRef.current = null;
    } catch (error) {
      setState("error");
      setStatusMessage(error instanceof Error ? error.message : "Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut.");
    }
  }

  return (
    <section id="kontakt" aria-labelledby="kontakt-title" className="section-pad grid-bg">
      <div className="section-shell grid gap-5 sm:gap-8 lg:grid-cols-[.82fr_1.18fr] lg:items-start">
        <div className="rounded-[1.5rem] border border-white/8 bg-black/35 p-5 backdrop-blur-sm sm:rounded-[2rem] sm:p-9">
          <div className="eyebrow">Kontakt</div>
          <h2 id="kontakt-title" className="font-display mt-3 text-[2.6rem] font-semibold leading-[.95] sm:mt-4 sm:text-5xl">Ihre Liegenschaft.<br /><span className="gold-text">Unser Angebot.</span></h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/60 sm:mt-6 sm:text-base sm:leading-7">Welche Arbeiten sollen wir übernehmen? Wählen Sie eine oder mehrere Leistungen. Umfang und Termine klären wir mit Ihnen im persönlichen Gespräch.</p>
          <div className="mt-5 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 sm:mt-9 sm:block sm:space-y-5">
            {contacts.map(([Icon, label, value, href]) => {
              const I = Icon as typeof Phone;
              const external = String(href).startsWith("http");
              return (
                <a key={String(label)} href={String(href)} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className="group flex min-w-0 items-center gap-2.5 rounded-xl border border-white/7 bg-white/[.025] p-3 transition hover:border-[#D4AF37]/35 sm:gap-4 sm:rounded-2xl sm:p-4">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#D4AF37]/30 text-[#D4AF37] sm:h-11 sm:w-11"><I size={19} aria-hidden="true" /></div>
                  <div className="min-w-0"><div className="text-[10px] uppercase tracking-[.12em] text-white/55 sm:text-xs sm:tracking-[.15em]">{String(label)}</div><div className="mt-0.5 break-words text-xs text-white/80 sm:mt-1 sm:text-base">{String(value)}</div></div>
                </a>
              );
            })}
            <div className="min-[420px]:col-span-2 flex items-center gap-3 px-1 pt-1 text-xs text-white/55 sm:gap-4 sm:px-4 sm:text-sm"><Clock3 size={18} className="text-[#D4AF37]" aria-hidden="true" /> Mo–Fr: 07:00–16:00 Uhr</div>
          </div>
        </div>

        <div id="angebot" className="scroll-mt-24 rounded-[1.5rem] border border-[#D4AF37]/20 bg-[#101010]/92 p-5 shadow-[0_30px_100px_rgba(0,0,0,.35)] sm:rounded-[2rem] sm:p-9">
          <div className="flex items-center justify-between gap-6"><div><div className="eyebrow">Für Hausverwaltungen</div><h3 className="font-display mt-2 text-3xl font-semibold sm:mt-3 sm:text-4xl">Individuelles Angebot anfordern</h3></div><div className="hidden h-14 w-14 place-items-center rounded-full bg-[#D4AF37] text-black sm:grid" aria-hidden="true"><Send size={22} /></div></div>
          {offer.preview && <p className="mt-4 rounded-lg bg-amber-100/5 px-3 py-2 text-sm text-amber-200">Testversion · Bitte verwenden Sie Beispieldaten. Es wird keine E-Mail versendet.</p>}
          <form onSubmit={submit} onChange={() => {setSummary(""); setStatusMessage("");}} onFocusCapture={markFormStarted} noValidate className="mt-6 grid gap-3.5 sm:mt-8 sm:grid-cols-2 sm:gap-4">
            <fieldset className="min-w-0 sm:col-span-2" aria-describedby={errors.services ? "services-error" : undefined}>
              <legend className="mb-2 text-sm text-white/80">Gewünschte Leistungen <span className="text-white/55">· Mehrfachauswahl</span></legend>
              <div className="grid gap-2 min-[410px]:grid-cols-2">
                {serviceNames.map(service => {
                  const active = offer.services.includes(service);
                  return (
                    <label key={service} className={`relative flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium focus-within:ring-2 focus-within:ring-amber-200 ${active ? "border-[#D4AF37]/60 bg-[#D4AF37]/10 text-[#f4d875]" : "border-white/15 bg-white/[.025] text-white/75 hover:border-white/40"}`}>
                      <input type="checkbox" className="sr-only" name="services" value={service}
                        checked={active} onChange={() => offer.toggle(service)} />
                      <span className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded border ${active ? "border-[#D4AF37] bg-[#D4AF37] text-black" : "border-white/35"}`} aria-hidden="true">
                        {active && <Check size={14} strokeWidth={3} />}
                      </span>
                      {service}
                    </label>
                  );
                })}
              </div>
              {errors.services && <p id="services-error" className="field-error">{errors.services}</p>}
            </fieldset>
            <div>
              <label htmlFor="buildings" className="text-sm text-white/70">Anzahl der Gebäude</label>
              <input id="buildings" name="buildings" type="number" step={1} min={1} max={9999} inputMode="numeric"
                placeholder="z. B. 3" className="mt-2" aria-invalid={Boolean(errors.buildings)}
                aria-describedby={errors.buildings ? "buildings-error" : undefined} />
              {errors.buildings && <p id="buildings-error" className="field-error">{errors.buildings}</p>}
            </div>
            <div>
              <label htmlFor="frequency" className="text-sm text-white/70">Einsatzhäufigkeit</label>
              <select name="frequency" id="frequency" className="mt-2 h-[56px] w-full min-w-0 rounded-2xl border border-white/15 bg-[#191919] px-3 text-white focus:border-[#D4AF37]"
                aria-invalid={Boolean(errors.frequency)} aria-describedby={errors.frequency ? "frequency-error" : undefined}>
                <option value="">Nach Vereinbarung</option>
                {frequencies.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
              {errors.frequency && <p id="frequency-error" className="field-error">{errors.frequency}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="address" className="text-sm text-white/70">Objektadresse oder Ort</label>
              <input id="address" name="address" autoComplete="off" maxLength={240} placeholder="Straße, Hausnummer, PLZ und Ort"
                className="mt-2" aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? "address-error" : undefined} />
              {errors.address && <p id="address-error" className="field-error">{errors.address}</p>}
            </div>
            <div>
              <label htmlFor="name" className="text-sm text-white/65">Name *</label>
              <input id="name" name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Vor- und Nachname" className="mt-2" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
              {errors.name && <p id="name-error" className="field-error">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="phone" className="text-sm text-white/65">Telefon</label>
              <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} placeholder="+43 ..." className="mt-2" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : undefined} />
              {errors.phone && <p id="phone-error" className="field-error">{errors.phone}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="email" className="text-sm text-white/65">E-Mail *</label>
              <input id="email" name="email" required type="email" autoComplete="email" maxLength={254} placeholder="name@email.at" className="mt-2" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
              {errors.email && <p id="email-error" className="field-error">{errors.email}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="message" className="text-sm text-white/65">Nachricht{offer.services.length ? " (optional)" : " oder Leistung auswählen"}</label>
              <textarea id="message" name="message" required={!offer.services.length} minLength={offer.services.length ? undefined : 10} maxLength={3000} placeholder="Weitere Adressen, besondere Anforderungen oder gewünschter Starttermin" className="mt-2" aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined} />
              {errors.message && <p id="message-error" className="field-error">{errors.message}</p>}
            </div>

            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="privacy" className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/8 bg-white/[.02] px-4 py-4 text-sm leading-6 text-white/55 transition hover:border-[#D4AF37]/25 hover:bg-[#D4AF37]/[.025]">
                <input id="privacy" name="privacy" required type="checkbox" className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer accent-[#D4AF37]" aria-invalid={Boolean(errors.privacy)} aria-describedby={errors.privacy ? "privacy-error" : undefined} />
                <span>Ich stimme zu, dass meine Angaben ausschließlich zur Bearbeitung meiner Anfrage verwendet werden.</span>
              </label>
              {errors.privacy && <p id="privacy-error" className="field-error">{errors.privacy}</p>}
            </div>

            <div className="sm:col-span-2 pt-2">
              <button type="submit" disabled={state === "sending"} aria-busy={state === "sending"} className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-[#D4AF37] px-7 py-4 font-semibold text-black transition hover:bg-[#e6c95f] disabled:cursor-not-allowed disabled:opacity-60">
                {state === "sending" ? "Wird gesendet…" : offer.preview ? "Anfrage prüfen" : "Individuelles Angebot anfordern"}<Send size={18} aria-hidden="true" />
              </button>
              <div aria-live="polite" aria-atomic="true">
                {statusMessage && <p className={`mt-4 text-sm ${state === "success" ? "text-emerald-300" : "text-red-300"}`}>{statusMessage}</p>}
                {summary && <div className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-white/5 p-4 text-sm leading-6 text-white/80">{summary}</div>}
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
