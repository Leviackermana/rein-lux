import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, ClipboardCheck, FileText, MapPin } from "lucide-react";
import CookieBanner from "./CookieBanner";
import { PilotLink } from "./OfferSelection";

export function B2BHero({ management = false }: { management?: boolean }) {
  return (
    <section id="home" className={management ? "intro intro-management" : "intro"} aria-labelledby="intro-title">
      <div className="intro-photo">
        <Image src={management ? "/images/about-hallway.webp" : "/images/hero-entrance.webp"}
          alt="" fill priority fetchPriority="high" sizes="(min-width: 960px) 68vw, 100vw" />
      </div>
      <div className="section-shell intro-inner">
        <p className="intro-location">Für Hausverwaltungen <span>Wien · Niederösterreich · Burgenland</span></p>
        <h1 className="font-display" id="intro-title">
          {management ? <>Eine Liegenschaft. <span className="gold-text">Ein Pilotprojekt.</span></>
            : <>Hausbetreuung, die Sie <span className="gold-text">nicht verwalten müssen.</span></>}
        </h1>
        <p className="intro-description">{management
          ? "Gibt es immer wieder Beschwerden zum selben Objekt? Erproben Sie unsere Betreuung für rund 45 Tage und entscheiden Sie danach, wie es weitergeht."
          : "Hausbetreuung, Entrümpelung, Gartenpflege und Winterdienst. Ein fester Ansprechpartner für Ihre Liegenschaft."}</p>
        <div className="intro-actions">
          {management ? <PilotLink /> : <a className="cta-gold" href="#angebot">Angebot anfordern <ArrowRight aria-hidden="true" size={18}/></a>}
          <a className="text-link" href={management ? "#pilot" : "#leistungen"}>
            {management ? "So läuft der Pilot ab" : "Leistungen ansehen"} <ArrowDown aria-hidden="true" size={16}/>
          </a>
        </div>
        {!management && <div className="credentials" id="ueber-uns">
          <span><strong>15+</strong> Jahre Branchenerfahrung</span>
          <span><strong>30+</strong> betreute Objekte</span>
        </div>}
      </div>
      <CookieBanner />
    </section>
  );
}

const steps = [
  [MapPin, "Besichtigung", "Wir besichtigen Ihre Liegenschaft und klären mit Ihnen, welche Arbeiten anstehen."],
  [FileText, "Angebot", "Sie erhalten ein Angebot mit Leistungen und Intervallen. Wir benennen Ihren festen Ansprechpartner."],
  [ClipboardCheck, "Betreuung und Kontrolle", "Wir prüfen die Arbeit und kümmern uns um berechtigte Reklamationen bis zur Erledigung."],
] as const;

export function WorkProcess() {
  return (
    <section id="ablauf" className="section-pad workflow" aria-labelledby="ablauf-title">
      <div className="section-shell">
        <div className="eyebrow" id="system">Zusammenarbeit</div>
        <h2 className="section-title" id="ablauf-title">So betreuen wir Ihr Objekt.</h2>
        <ol className="work-steps">
          {steps.map(([Icon, title, body], i) => <li key={title}>
            <div className="step-head"><Icon aria-hidden="true" size={25} strokeWidth={1.5}/><span>0{i+1}</span></div>
            <h3>{title}</h3>
            <p>{body}</p>
          </li>)}
        </ol>
      </div>
    </section>
  );
}

export function PilotSection() {
  return (
    <section id="pilot" className="pilot-callout section-pad" aria-labelledby="pilot-title">
      <div className="section-shell pilot-inner">
        <div id="hausverwaltungen">
          <div className="eyebrow">Für Hausverwaltungen</div>
          <h2 className="section-title" id="pilot-title">Mit einer Liegenschaft starten.</h2>
          <p>Bei wiederkehrenden Beschwerden können Sie die Betreuung für rund 45 Tage erproben. Wir vereinbaren die Kriterien vorab und werten die Ergebnisse gemeinsam aus.</p>
          <Link className="text-link" href="/hausverwaltungen#pilot">Pilotprojekt ansehen <ArrowUpRight size={17} aria-hidden="true"/></Link>
        </div>
        <div className="pilot-days" aria-hidden="true"><span className="font-display gold-text">45</span> Tage</div>
      </div>
    </section>
  );
}

const questions = [
  ["Können wir mit einem einzelnen Objekt beginnen?", "Ja. Sie können mit einer einzelnen Liegenschaft starten. Weitere Objekte besprechen wir bei Bedarf."],
  ["Können wir Winterdienst oder Gartenpflege einzeln anfragen?", "Ja. Wählen Sie die gewünschte Leistung aus. Ob wir sie für Ihr Objekt übernehmen können, klären wir anhand des Standorts und des Umfangs."],
  ["Melden Sie Schäden am Gebäude?", "Auf Wunsch melden wir vereinbarte sichtbare Auffälligkeiten, die uns bei der Arbeit begegnen. Eine technische Objektprüfung ist damit nicht verbunden."],
  ["Welche Dokumentation erhalten wir?", "Im Angebot halten wir fest, welche Leistungsnachweise und Qualitätskontrollen für Ihre Liegenschaft verfügbar und vereinbart sind."],
] as const;

export function FAQ() {
  return (
    <section id="faq" className="section-pad" aria-labelledby="faq-title">
      <div className="section-shell faq-grid">
        <div><div className="eyebrow">FAQ</div><h2 className="section-title" id="faq-title">Häufige Fragen</h2></div>
        <div>{questions.map(([q,a]) => <details className="faq-item" key={q}>
          <summary>{q}<ChevronDown size={20} aria-hidden="true"/></summary><p>{a}</p>
        </details>)}</div>
      </div>
    </section>
  );
}

export function ManagementGuide() {
  return (
    <>
      <section id="pilot" className="section-pad pilot-guide" aria-labelledby="pilot-title">
        <div className="section-shell guide-grid">
          <div>
            <div className="eyebrow">Pilotprojekt · rund 45 Tage</div>
            <h2 id="pilot-title" className="section-title">Was wir im Pilotprojekt erfassen</h2>
            <p>Sie wählen ein Objekt, bei dem Ihre Verwaltung häufig eingreifen muss. Gemeinsam legen wir vor dem Start fest, woran Sie die Betreuung beurteilen möchten.</p>
            <PilotLink />
          </div>
          <ol className="guide-list">
            <li><h3>Vor dem Start</h3><p>Beim Rundgang klären wir die betroffenen Flächen, die bisherigen Beschwerden und die gewünschten Intervalle. Umfang, Preis und Zuständigkeiten vereinbaren wir vorab.</p></li>
            <li><h3>Während der Betreuung</h3><p>Je nach Vereinbarung erfassen wir wiederholte Beschwerden, Rückfragen, Reaktionszeiten, Nachbesserungen und die Ergebnisse der Qualitätskontrollen.</p></li>
            <li><h3>Nach rund 45 Tagen</h3><p>Sie erhalten eine Auswertung. Wir besprechen offene Punkte, dann entscheiden Sie über eine Fortsetzung oder weitere Liegenschaften.</p></li>
          </ol>
        </div>
      </section>
      <section id="servicefaelle" className="section-pad workflow" aria-labelledby="case-title">
        <div className="section-shell guide-grid">
          <div><div className="eyebrow">Servicefälle</div><h2 id="case-title" className="section-title">Wer kümmert sich um eine Reklamation?</h2></div>
          <div><p>Melden Sie das Objekt, den betroffenen Bereich und die Beanstandung direkt Ihrem Ansprechpartner. Wir prüfen den vereinbarten Leistungsumfang, organisieren notwendige Nacharbeiten und geben Ihnen Rückmeldung.</p>
            <p>Welche Nachweise Sie erhalten und wie wir sichtbare Auffälligkeiten melden, legen wir für jedes Objekt fest. Technische Prüfungen sind davon ausgenommen.</p></div>
        </div>
      </section>
      <section id="umfang" className="section-pad" aria-labelledby="scope-title">
        <div className="section-shell guide-grid">
          <div><div className="eyebrow">Leistungsumfang</div><h2 className="section-title" id="scope-title">Wie entsteht Ihr Angebot?</h2></div>
          <div><p>Größe und Zugänglichkeit der Flächen, die Häufigkeit der Einsätze und saisonale Arbeiten bestimmen den Aufwand. Für die erste Anfrage genügen die gewünschte Leistung und Ihre Kontaktdaten.</p>
            <Link className="text-link" href="/#leistungen">Leistungen ansehen <ArrowUpRight size={17} aria-hidden="true"/></Link></div>
        </div>
      </section>
    </>
  );
}
