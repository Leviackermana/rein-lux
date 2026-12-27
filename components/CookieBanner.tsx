"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { CONSENT_EVENT, CONSENT_KEY } from "./AnalyticsConsent";

export const COOKIE_SETTINGS_EVENT = "reinlux-open-cookie-settings";
const GA_COOKIE_PATTERN = /^_ga(?:_|$)/;

function clearAnalyticsCookies() {
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = ["", host, "." + host];
  for (let i = 1; i < parts.length - 1; i++) {
    domains.push(parts.slice(i).join("."), "." + parts.slice(i).join("."));
  }
  const paths = ["/"];
  document.cookie.split(";").forEach((entry) => {
    const name = entry.split("=")[0]?.trim();
    if (!name || !GA_COOKIE_PATTERN.test(name)) return;
    for (const domain of domains) {
      for (const path of paths) {
        document.cookie = name + "=; Max-Age=0; path=" + path + "; SameSite=Lax" + (domain ? "; domain=" + domain : "");
      }
    }
  });
}

function subscribeToConsent(notify: () => void) {
  window.addEventListener(CONSENT_EVENT, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(CONSENT_EVENT, notify);
    window.removeEventListener("storage", notify);
  };
}

export default function CookieBanner() {
  const dialog = useRef<HTMLDialogElement>(null);
  const needsChoice = useSyncExternalStore(
    subscribeToConsent,
    () => localStorage.getItem(CONSENT_KEY) === null,
    () => false,
  );

  useEffect(() => {
    const openSettings = () => dialog.current?.showModal();
    window.addEventListener(COOKIE_SETTINGS_EVENT, openSettings);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, openSettings);
  }, []);

  function save(value: "accepted" | "rejected") {
    const previous = localStorage.getItem(CONSENT_KEY);
    localStorage.setItem(CONSENT_KEY, value);
    window.dispatchEvent(new Event(CONSENT_EVENT));
    dialog.current?.close();
    if (value === "rejected" && previous === "accepted") {
      clearAnalyticsCookies();
      window.location.reload();
    }
  }

  const content = (
    <div className="consent-content">
      <div>
        <h2>Datenschutz &amp; Cookies</h2>
        <p>Mit Ihrer Zustimmung nutzen wir Google Analytics zur Verbesserung unserer Website. Sie können Ihre Wahl jederzeit ändern. <a href="/datenschutz">Datenschutz</a></p>
      </div>
      <div className="consent-actions">
        <button type="button" onClick={() => save("rejected")}>Ablehnen</button>
        <button type="button" onClick={() => save("accepted")}>Akzeptieren</button>
      </div>
    </div>
  );

  return (
    <>
      {needsChoice && <div role="region" aria-label="Cookie-Einstellungen" className="consent-bar">
        <div className="section-shell">{content}</div>
      </div>}
      <dialog ref={dialog} aria-label="Cookie-Einstellungen" className="consent-dialog">
        {content}
        <form method="dialog"><button>Schließen</button></form>
      </dialog>
    </>
  );
}
