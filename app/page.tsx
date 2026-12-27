import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import MobileActions from "@/components/MobileActions";
import Navbar from "@/components/Navbar";
import { B2BHero, FAQ, PilotSection, WorkProcess } from "@/components/B2BContent";
import ServicesB2B from "@/components/ServicesB2B";
import { serviceNames } from "@/components/quote";

const areaServed = ["Wien", "Niederösterreich", "Burgenland"];
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://www.reinlux.at/#business",
  name: "REIN LUX REINIGUNG OG",
  url: "https://www.reinlux.at/",
  logo: "https://www.reinlux.at/rein-lux-logo.png",
  image: "https://www.reinlux.at/images/hero-entrance.webp",
  description: "Hausbetreuung für Hausverwaltungen in Wien, Niederösterreich und Burgenland.",
  telephone: ["+43 676 550 1395", "+43 660 363 9235"],
  email: "office@reinlux.at",
  address: {
    "@type": "PostalAddress", streetAddress: "Hlawkagasse 10/4/43",
    postalCode: "1100", addressLocality: "Wien", addressCountry: "AT",
  },
  areaServed,
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Leistungen für Hausverwaltungen",
    itemListElement: serviceNames.map(name => ({
      "@type": "Offer", itemOffered: { "@type": "Service", name, areaServed },
    })),
  },
};

export default function Home() {
  return <>
    <a href="#main-content" className="skip-link">Zum Inhalt springen</a>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <Navbar />
    <main id="main-content">
      <B2BHero />
      <ServicesB2B />
      <WorkProcess />
      <PilotSection />
      <FAQ />
      <Contact />
    </main>
    <Footer />
    <MobileActions />
  </>;
}
