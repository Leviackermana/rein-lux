"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import type { Service } from "./quote";

type Selection = {
  services: Service[];
  toggle: (service: Service) => void;
  suggested: Service | null;
  suggest: (service: Service | null) => void;
  pilot: boolean;
  setPilot: (value: boolean) => void;
  reset: () => void;
  preview: boolean;
};
const OfferContext = createContext<Selection | null>(null);

export function OfferSelection({ children, preview }: { children: ReactNode; preview: boolean }) {
  const [services, setServices] = useState<Service[]>([]);
  const [suggested, suggest] = useState<Service | null>(null);
  const [pilot, setPilot] = useState(false);
  function toggle(service: Service) {
    suggest(null);
    setServices(list => list.includes(service) ? list.filter(item => item !== service) : [...list, service]);
  }
  function reset() {
    setServices([]);
    setPilot(false);
    suggest(null);
  }
  return <OfferContext.Provider value={{ services, toggle, suggested, suggest, pilot, setPilot, reset, preview }}>
    {children}
  </OfferContext.Provider>;
}

export function useOffer() {
  const selection = useContext(OfferContext);
  if (!selection) throw new Error("OfferSelection is missing");
  return selection;
}

export function PilotLink() {
  const offer = useOffer();
  return <a className="cta-gold" href="#angebot" onClick={() => offer.setPilot(true)}>
    Pilotprojekt anfragen <ArrowRight size={18} aria-hidden="true" />
  </a>;
}
