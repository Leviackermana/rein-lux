import Image from "next/image";
import Link from "next/link";
import CookieSettingsLink from "./CookieSettingsLink";

export default function Footer() {
  return (
    <footer className="border-t border-white/6 bg-black py-7 pb-24 md:py-10">
      <div className="section-shell flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <a href="#home" className="inline-flex" aria-label="REIN LUX Startseite">
            <Image src="/rein-lux-logo.png" alt="REIN LUX Reinigung Logo" width={115} height={102} className="h-16 w-auto object-contain md:h-24" />
          </a>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/55">Hausbetreuung und ausgewählte Spezialleistungen für Wohn- und Geschäftsobjekte in Wien und Umgebung.</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/55">
          <a href="#leistungen" className="hover:text-[#D4AF37]">Leistungen</a>
          <a href="#hausverwaltungen" className="hover:text-[#D4AF37]">Warum wir</a>
          <Link href="/#ueber-uns" className="hover:text-[#D4AF37]">Über uns</Link>
          <a href="#kontakt" className="hover:text-[#D4AF37]">Kontakt</a>
        </div>
      </div>
      <div className="section-shell mt-9 flex flex-col justify-between gap-3 border-t border-white/6 pt-6 text-xs text-white/55 sm:flex-row">
        <span>© {new Date().getFullYear()} REIN LUX REINIGUNG OG. Alle Rechte vorbehalten.</span>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2"><a href="/impressum" className="hover:text-[#D4AF37]">Impressum</a><a href="/datenschutz" className="hover:text-[#D4AF37]">Datenschutzerklärung</a><CookieSettingsLink /><span>Hlawkagasse 10/4/43 · 1100 Wien</span></div>
      </div>
    </footer>
  );
}
