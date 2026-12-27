"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Service } from "./quote";

type Selection = {
  services: Service[];
  toggle: (service: Service) => void;
  suggest: (service: Service | null) => void;
  prepare: (service?: Service | null) => void;
  reset: () => void;
  preview: boolean;
};

const OfferContext = createContext<Selection | null>(null);

export function OfferSelection({ children, preview }: { children: ReactNode; preview: boolean }) {
  const [services, setServices] = useState<Service[]>([]);
  const [suggested, suggest] = useState<Service | null>(null);
  const [edited, setEdited] = useState(false);

  function toggle(service: Service) {
    setEdited(true);
    setServices(list => list.includes(service) ? list.filter(item => item !== service) : [...list, service]);
  }

  // Scrolling alone must never add services to a visitor's quote.
  function prepare(service = suggested) {
    if (!edited && service) setServices([service]);
  }

  function reset() {
    setServices([]);
    setEdited(false);
    suggest(null);
  }

  return (
    <OfferContext.Provider value={{ services, toggle, suggest, prepare, reset, preview }}>
      {children}
    </OfferContext.Provider>
  );
}

export function useOffer() {
  const selection = useContext(OfferContext);
  if (!selection) throw new Error("OfferSelection is missing");
  return selection;
}
