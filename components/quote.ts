export const serviceNames = ["Hausbetreuung", "Entrümpelung", "Gartenpflege", "Winterdienst"] as const;
export type Service = typeof serviceNames[number];

export const frequencies = [
  "Einmalig", "Täglich", "Mehrmals pro Woche", "Wöchentlich",
  "Alle zwei Wochen", "Monatlich", "Saisonal", "Je nach Bedarf", "Je nach Leistung",
] as const;

export type FieldErrors = Partial<Record<
  "name" | "phone" | "email" | "message" | "privacy" | "services" | "buildings" | "address" | "frequency", string
>>;

export function serviceList(value: unknown): Service[] {
  return Array.isArray(value) ? serviceNames.filter(name => value.includes(name)) : [];
}

// A free-text query remains possible without a service selection.
export function validateQuote(input: Record<string, unknown>): FieldErrors {
  const errors: FieldErrors = {};
  const name = String(input.name ?? "").trim();
  const email = String(input.email ?? "").trim();
  const phone = String(input.phone ?? "").trim();
  const message = String(input.message ?? "").trim();
  const buildings = String(input.buildings ?? "").trim();
  const services = serviceList(input.services);
  if (input.services !== undefined && (!Array.isArray(input.services) || services.length !== input.services.length)) {
    errors.services = "Bitte wählen Sie die Leistungen aus der Liste aus.";
  }
  if (buildings && !/^[1-9]\d{0,3}$/.test(buildings)) errors.buildings = "Bitte geben Sie 1 bis 9999 Gebäude an.";
  if (input.frequency && !frequencies.some(f => f === input.frequency)) errors.frequency = "Bitte wählen Sie ein Intervall aus der Liste aus.";
  if (input.address && (typeof input.address !== "string" || input.address.length > 240)) errors.address = "Bitte verwenden Sie höchstens 240 Zeichen.";
  if (name.length < 2) errors.name = "Bitte geben Sie Ihren Namen ein.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
  if (phone && !/^[+()\d\s/-]{6,30}$/.test(phone)) errors.phone = "Bitte prüfen Sie die Telefonnummer.";
  if (!services.length && input.pilot !== true && message.length < 10) errors.message = "Wählen Sie eine Leistung oder beschreiben Sie Ihre Anfrage mit mindestens 10 Zeichen.";
  if (input.privacy !== true && input.privacy !== "on" && input.privacy !== "true") errors.privacy = "Bitte bestätigen Sie die Datenschutzhinweise.";
  return errors;
}
