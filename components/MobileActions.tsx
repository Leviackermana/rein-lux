"use client";

import { useEffect, useState } from "react";
import { useOffer } from "./OfferSelection";
import { FileText, Phone } from "lucide-react";

export default function MobileActions() {
  const offer = useOffer();
  const [inForm, setInForm] = useState(false);
  const [inIntro, setInIntro] = useState(true);
  useEffect(() => {
    const form = document.getElementById("angebot");
    const primary = document.querySelector(".intro-actions .cta-gold");
    if (!form || !primary) return;
    const obs = new IntersectionObserver(([entry]) => setInForm(entry.isIntersecting), {
      rootMargin: "-64px 0px -64px",
    });
    obs.observe(form);
    const intro = new IntersectionObserver(([entry]) => setInIntro(entry.isIntersecting), {
      rootMargin: "-64px 0px 0px",
    });
    intro.observe(primary);
    return () => { obs.disconnect(); intro.disconnect(); };
  }, []);
  return (
    <nav aria-label="Schnellaktionen" className="quick-actions" data-compact={inForm || inIntro}>
      <a href="tel:+436765501395"><Phone size={16} aria-hidden="true" />Anrufen</a>
      <a href="#angebot" className="cta-gold">
        <FileText size={16} aria-hidden="true" />
        {offer.services.length ? `Zum Angebot (${offer.services.length})` : "Angebot anfordern"}
      </a>
    </nav>
  );
}
