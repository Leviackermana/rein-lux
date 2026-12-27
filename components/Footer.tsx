import Image from "next/image";
import Link from "next/link";
import CookieSettingsLink from "./CookieSettingsLink";

export default function Footer({ management = false }: { management?: boolean }) {
  return (
    <footer className="site-end">
      <div className="section-shell">
        <div className="foot-main">
          <Link href="/" aria-label="REIN LUX Startseite">
            <Image src="/rein-lux-logo.png" alt="REIN LUX Reinigung" width={95} height={84} className="brand-image" />
          </Link>
          <p>Hausbetreuung in Wien, Niederösterreich<br/> und im Burgenland.</p>
          <nav aria-label="Fußnavigation">
            <Link href={management ? "/#leistungen" : "#leistungen"}>Leistungen</Link>
            <Link href={management ? "/#ablauf" : "#ablauf"}>Ablauf</Link>
            <Link href={management ? "/" : "/hausverwaltungen"}>{management ? "Startseite" : "Für Hausverwaltungen"}</Link>
            <a href="#kontakt">Kontakt</a>
          </nav>
        </div>
        <div className="foot-bottom">
          <span>© {new Date().getFullYear()} REIN LUX REINIGUNG OG</span>
          <a href="/impressum">Impressum</a><a href="/datenschutz">Datenschutzerklärung</a>
          <CookieSettingsLink />
        </div>
      </div>
    </footer>
  );
}
