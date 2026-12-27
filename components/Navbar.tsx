"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, Phone, X } from "lucide-react";

const homeLinks = [
  ["Leistungen", "#leistungen"], ["Ablauf", "#ablauf"],
  ["Für Hausverwaltungen", "/hausverwaltungen"], ["FAQ", "#faq"],
];
const guideLinks = [
  ["Startseite", "/"], ["Pilotprojekt", "#pilot"],
  ["Servicefälle", "#servicefaelle"], ["Leistungsumfang", "#umfang"],
];

export default function Navbar({ management = false }: { management?: boolean }) {
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // A direct fragment can be resolved before fonts and the consent row settle.
  // Never move the viewport after the visitor starts interacting.
  useEffect(() => {
    const hash = location.hash;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    const controller = new AbortController();
    const cancel = () => controller.abort();
    for (const event of ["pointerdown", "wheel", "keydown", "touchstart"]) {
      window.addEventListener(event, cancel, { once: true, passive: true, signal: controller.signal });
    }
    const align = () => {
      if (!controller.signal.aborted && location.hash === hash) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
      }
    };
    requestAnimationFrame(() => requestAnimationFrame(align));
    document.fonts.ready.then(() => requestAnimationFrame(align));
    return cancel;
  }, [management]);

  useEffect(() => {
    if (!open) return;
    nav.current?.querySelector("a")?.focus({ preventScroll: true });
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const closeOnResize = () => setOpen(false);
    const wide = matchMedia("(min-width: 960px)");
    wide.addEventListener("change", closeOnResize);
    window.addEventListener("keydown", close);
    return () => {
      wide.removeEventListener("change", closeOnResize);
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  return <header className="topbar" data-open={open} onBlur={e => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }}>
    <div className="section-shell topbar-inner">
      <Link href="/" aria-label="REIN LUX Startseite" onClick={() => setOpen(false)}>
        <Image src="/rein-lux-logo.png" alt="REIN LUX Reinigung" width={95} height={84} priority className="brand-image" />
      </Link>
      <a className="top-phone" href="tel:+436765501395"><Phone size={16} aria-hidden="true"/>Anrufen</a>
      <button ref={toggle} type="button" className="menu-toggle" onClick={() => setOpen(v => !v)}
        aria-label={open ? "Menü schließen" : "Menü öffnen"} aria-expanded={open} aria-controls="primary-nav">
        {open ? <X/> : <Menu/>}
      </button>
      <nav ref={nav} id="primary-nav" aria-label="Hauptnavigation">
        {(management ? guideLinks : homeLinks).map(([label, href]) => href.startsWith("/") ?
          <Link href={href} key={href} onClick={() => setOpen(false)}>{label}</Link> :
          <a href={href} key={href} onClick={() => setOpen(false)}>{label}</a>)}
        <a href="#angebot" onClick={() => setOpen(false)} className="cta-gold">Angebot anfordern</a>
      </nav>
    </div>
    {open && <div aria-hidden="true" className="menu-shade" onClick={() => setOpen(false)}/>}
  </header>;
}
