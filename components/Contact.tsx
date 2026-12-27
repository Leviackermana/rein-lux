"use client";

import { FormEvent, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, Clock3, Mail, MapPin, Phone } from "lucide-react";
import { useOffer } from "./OfferSelection";
import { serviceNames, frequencies, validateQuote, type FieldErrors } from "./quote";

const contacts = [
  [Phone, "Dejan Simijonovic", "+43 676 550 1395", "tel:+436765501395"],
  [Phone, "Sladjana Mitrovic", "+43 660 363 9235", "tel:+436603639235"],
  [Mail, "E-Mail", "office@reinlux.at", "mailto:office@reinlux.at"],
  [MapPin, "Adresse", "Hlawkagasse 10/4/43, 1100 Wien", "https://www.google.com/maps/search/?api=1&query=Hlawkagasse+10%2F4%2F43+1100+Wien"],
] as const;

export default function Contact({ management = false }: { management?: boolean }) {
  const offer = useOffer();
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; summary?: string; selection?: string }>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const started = useRef<number | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLDetailsElement>(null);
  const hasSelection = offer.services.length > 0 || offer.pilot;
  const selection = [offer.pilot, ...offer.services].join("|");

  function markStarted() {
    if (started.current !== null) return;
    started.current = Date.now();
    if (!offer.preview) window.dispatchEvent(new Event("reinlux-quote-start"));
  }

  function invalid(form: HTMLFormElement, issues: FieldErrors) {
    setErrors(issues);
    const first = Object.keys(issues)[0];
    const field = form.elements.namedItem(first);
    const el = field instanceof HTMLElement ? field : form.querySelector<HTMLInputElement>("input[name=services]");
    if (details.current?.contains(el) && details.current) details.current.open = true;
    el?.focus();
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const element = e.currentTarget;
    const form = new FormData(element);
    const payload = { ...Object.fromEntries(form.entries()), services: form.getAll("services"), pilot: offer.pilot };
    const issues = validateQuote(payload);
    setResult(undefined);
    if (Object.keys(issues).length) return invalid(element, issues);
    setSending(true);
    setErrors({});
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, startedAt: started.current ?? Date.now() }),
      });
      const data = await response.json().catch(() => ({}));
      if (data.fieldErrors) return invalid(element, data.fieldErrors);
      if (!response.ok || !data.ok) {
        setResult({ success: false, message: response.status === 429 ? data.error
          : response.status === 400 ? "Bitte prüfen Sie Ihre Angaben und versuchen Sie es in wenigen Sekunden erneut."
          : "Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder rufen Sie uns an." });
      } else if (offer.preview) {
        setResult({ success: true, message: "Anfrage geprüft. Diese Vorschau wurde nicht versendet.", summary: data.preview, selection });
      } else {
        window.dispatchEvent(new Event("reinlux-quote-sent"));
        offer.reset();
        element.reset();
        if (details.current) details.current.open = false;
        started.current = null;
        setResult({ success: true, message: "Vielen Dank. Ihre Anfrage wurde erfolgreich gesendet." });
      }
    } catch {
      setResult({ success: false, message: "Bitte überprüfen Sie Ihre Verbindung oder kontaktieren Sie uns telefonisch." });
    } finally {
      setSending(false);
      requestAnimationFrame(() => {
        if (summaryRef.current?.textContent) summaryRef.current.scrollIntoView({ block: "nearest" });
      });
    }
  }

  function field(key: keyof FieldErrors) {
    return { id: key, name: key, "aria-invalid": !!errors[key], "aria-describedby": errors[key] ? key + "-error" : undefined };
  }
  function warning(key: keyof FieldErrors) {
    return errors[key] && <p className="field-error" id={key + "-error"}>{errors[key]}</p>;
  }
  return (
    <section id="kontakt" aria-labelledby="kontakt-title" className="section-pad contact-block">
      <div className="section-shell quote-grid">
        <div className="contact-info">
          <div className="eyebrow">Kontakt</div>
          <h2 id="kontakt-title" className="section-title">Ihre Liegenschaft.<br/><span className="gold-text">Unser Angebot.</span></h2>
          <p>Sie möchten zuerst mit uns sprechen? Rufen Sie uns an oder schreiben Sie uns.</p>
          <address>
            {contacts.map(([Icon, name, value, href]) => (
              <a key={name} href={href} target={href.startsWith("https") ? "_blank" : undefined} rel="noreferrer">
                <Icon size={20} aria-hidden="true" />
                <span><small>{name}</small>{value}</span>
              </a>
            ))}
            <div><Clock3 size={17} aria-hidden="true"/> Mo–Fr: 07:00–16:00 Uhr</div>
          </address>
        </div>

        <div id="angebot" className="quote-card" tabIndex={-1}>
          <h3 className="font-display">Angebot anfordern</h3>
          {offer.preview && <p className="test-note">Testversion · Nur Beispieldaten verwenden. Kein E-Mail-Versand.</p>}
          <form method="post" action="/api/contact" onSubmit={submit} onFocusCapture={markStarted} noValidate
            onChange={event => {
              setResult(undefined);
              const name = event.target.getAttribute("name");
              if (!name) return;
              setErrors(old => ({ ...old, [name]: undefined, ...(["services", "pilot"].includes(name) ? { message: undefined } : {}) }));
            }}>
            <fieldset className="whole">
              <legend>Gewünschte Leistungen <span>· Mehrfachauswahl</span></legend>
              <div className="service-checks">
                {serviceNames.map(service => {
                  const active = offer.services.includes(service);
                  const suggested = !hasSelection && service === offer.suggested;
                  return <label key={service} data-checked={active}>
                    <input type="checkbox" className="sr-only" name="services" value={service}
                      checked={active} onChange={() => offer.toggle(service)} />
                    <span className="check-box" aria-hidden="true">{active && <Check size={14} strokeWidth={3} />}</span>
                    <span>{service}{suggested && <small>Zuletzt angesehen</small>}</span>
                  </label>;
                })}
              </div>
              {warning("services")}
              {(management || offer.pilot) && <label className="pilot-check">
                <input type="checkbox" name="pilot" checked={offer.pilot} onChange={e => offer.setPilot(e.target.checked)} />
                Pilotprojekt für rund 45 Tage anfragen
              </label>}
            </fieldset>

            <div><label htmlFor="name">Name *</label>
              <input {...field("name")} autoComplete="name" required minLength={2} maxLength={100} placeholder="Vor- und Nachname" />{warning("name")}</div>
            <div><label htmlFor="email">E-Mail *</label>
              <input {...field("email")} autoComplete="email" required type="email" maxLength={254} placeholder="name@firma.at" />{warning("email")}</div>
            <div className="whole"><label htmlFor="phone">Telefon (optional)</label>
              <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={30} placeholder="+43 …" />{warning("phone")}</div>

            <details className="whole object-details" ref={details}>
              <summary>Objektdetails ergänzen (optional) <ChevronDown size={18} aria-hidden="true" /></summary>
              <div className="detail-fields">
                <div><label htmlFor="buildings">Anzahl der Gebäude</label>
                  <input {...field("buildings")} type="number" step={1} min={1} max={9999} inputMode="numeric" placeholder="z. B. 3" />{warning("buildings")}</div>
                <div><label htmlFor="frequency">Einsatzhäufigkeit</label>
                  <select {...field("frequency")}><option value="">Nach Vereinbarung</option>
                    {frequencies.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>{warning("frequency")}</div>
                <div className="whole"><label htmlFor="address">Objektadresse oder Ort</label>
                  <input {...field("address")} autoComplete="off" maxLength={240} placeholder="Straße, Hausnummer, PLZ und Ort" />{warning("address")}</div>
              </div>
            </details>
            <div className="whole">
              <label htmlFor="message">{hasSelection ? "Nachricht (optional)" : "Nachricht oder Leistung auswählen *"}</label>
              <textarea {...field("message")} required={!hasSelection} minLength={hasSelection ? undefined : 10} maxLength={3000}
                placeholder={hasSelection ? "Besonderheiten oder gewünschter Beginn" : "Ohne Auswahl bitte mindestens 10 Zeichen schreiben."} />
              {!hasSelection && warning("message")}
            </div>
            <div hidden aria-hidden="true"><label htmlFor="website">Website</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
            <div className="whole">
              <label className="privacy-label" htmlFor="privacy">
                <input {...field("privacy")} required type="checkbox" />
                <span>Ich habe die <a href="/datenschutz" target="_blank" rel="noopener noreferrer">Datenschutzerklärung</a> gelesen und stimme der Verwendung meiner Angaben für diese Anfrage zu. *</span>
              </label>{warning("privacy")}
            </div>
            <button type="submit" className="whole cta-gold" disabled={sending} aria-busy={sending}>
              {sending ? (offer.preview ? "Wird geprüft…" : "Wird gesendet…") : offer.preview ? "Anfrage prüfen" : "Angebot anfordern"}
              <ArrowRight size={18} aria-hidden="true"/>
            </button>
            <div className="whole form-response" aria-live="polite" aria-atomic="true" ref={summaryRef}>
              {result && (!result.selection || result.selection === selection) && <>
                <p data-ok={result.success}>{result.message}</p>
                {result.summary && <div>{result.summary}</div>}
              </>}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
