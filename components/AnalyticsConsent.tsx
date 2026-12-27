"use client";

import { useEffect, useState } from "react";
import { GoogleAnalytics, sendGAEvent } from "@next/third-parties/google";

export const CONSENT_KEY = "reinlux-analytics-consent-v1";
export const CONSENT_EVENT = "reinlux-consent-updated";

export default function AnalyticsConsent() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const sync = () => setEnabled(localStorage.getItem(CONSENT_KEY) === "accepted");
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CONSENT_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const track = (event: Event) => {
      if (localStorage.getItem(CONSENT_KEY) !== "accepted") return;
      if (event.type === "click") {
        if (event.target instanceof Element && event.target.closest('a[href^="tel:"]')) {
          sendGAEvent("event", "phone_click");
        }
      } else {
        sendGAEvent("event", event.type === "reinlux-quote-start" ? "quote_start" : "generate_lead");
      }
    };
    document.addEventListener("click", track);
    window.addEventListener("reinlux-quote-start", track);
    window.addEventListener("reinlux-quote-sent", track);
    return () => {
      document.removeEventListener("click", track);
      window.removeEventListener("reinlux-quote-start", track);
      window.removeEventListener("reinlux-quote-sent", track);
    };
  }, [enabled]);

  return enabled ? <GoogleAnalytics gaId="G-J2R9PFZDGW" /> : null;
}
