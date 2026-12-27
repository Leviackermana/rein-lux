import type { Metadata } from "next";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import MobileActions from "@/components/MobileActions";
import Navbar from "@/components/Navbar";
import { B2BHero, ManagementGuide } from "@/components/B2BContent";

const title = "Hausbetreuung für Hausverwaltungen";
const description = "Erproben Sie die Betreuung einer Liegenschaft für rund 45 Tage. Ablauf, Qualitätskontrollen und Auswertung für Hausverwaltungen in Wien, Niederösterreich und Burgenland.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/hausverwaltungen" },
  openGraph: { title, description, url: "/hausverwaltungen", locale: "de_AT", images: ["/og-rein-lux.jpg"] },
};

export default function Hausverwaltungen() {
  return <>
    <a href="#main-content" className="skip-link">Zum Inhalt springen</a>
    <Navbar management />
    <main id="main-content">
      <B2BHero management />
      <ManagementGuide />
      <Contact management />
    </main>
    <Footer management />
    <MobileActions />
  </>;
}
