import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Cormorant_Garamond, Instrument_Sans, Lato, Playfair_Display, Space_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Footer from "@/components/Footer";
import { services } from "@/components/sections/Services";
import { site } from "@/lib/site";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

// Hero copy: high-contrast transitional serif with sturdier hairlines than Bodoni, so it stays legible.
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

// Home hero: Garamond-style display serif and a clean humanist sans for its nav, copy and buttons.
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Architects & Interior Designers in Guwahati`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "architects in Guwahati",
    "interior designers in Guwahati",
    "architecture firm Assam",
    "home design Northeast India",
    "renovation Guwahati",
    "commercial architecture Guwahati",
    "landscape design Assam",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: site.name,
    title: `${site.name} | Architects & Interior Designers in Guwahati`,
    description: site.description,
    images: [
      {
        url: "/images/landscape-villa-guwahati.jpg",
        width: 1448,
        height: 1086,
        alt: "Villa designed by Studio.B Architects in Guwahati",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} | Architects & Interior Designers in Guwahati`,
    description: site.description,
    images: ["/images/landscape-villa-guwahati.jpg"],
  },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  // Search Console / Bing Webmaster ownership checks: paste the code each one gives you (only the
  // content="..." value of its meta tag) into these settings in apphosting.yaml or .env.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim()
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION.trim() }
      : undefined,
  },
  category: "Architecture and interior design",
  formatDetection: { telephone: true, email: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#f2ebdd",
  width: "device-width",
  initialScale: 1,
};

// Structured data for Google and AI answer engines: who the studio is, where, what it does.
const business = {
  "@type": "ProfessionalService",
  "@id": `${site.url}/#business`,
  name: site.name,
  alternateName: ["Studio B Architects", "Studio.B"],
  description: site.description,
  slogan: site.tagline,
  url: site.url,
  image: `${site.url}/images/landscape-villa-guwahati.jpg`,
  logo: `${site.url}/logo.png`,
  email: site.email,
  telephone: site.phones.map((p) => `+91${p}`),
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  hasMap: site.mapsUrl,
  areaServed: [
    { "@type": "City", name: "Guwahati" },
    { "@type": "State", name: "Assam" },
    { "@type": "Place", name: site.areaServed },
  ],
  knowsAbout: [
    "Architecture",
    "Interior design",
    "Renovation and remodelling",
    "Building permission and approvals",
    "Landscape design",
    "Project consultation",
  ],
  // What the studio offers, as Google and AI assistants read it.
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Architecture and interior design services",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.text, areaServed: site.areaServed },
    })),
  },
  // The studio's own profiles; the founder's personal LinkedIn belongs to her, below.
  sameAs: site.socials.filter((s) => s.url && !s.person).map((s) => s.url),
  founder: { "@id": `${site.url}/#founder` },
};

const founder = {
  "@type": "Person",
  "@id": `${site.url}/#founder`,
  name: site.founder.name,
  jobTitle: site.founder.jobTitle,
  worksFor: { "@id": `${site.url}/#business` },
  url: `${site.url}/about`,
  // Council of Architecture (India) registration
  identifier: { "@type": "PropertyValue", propertyID: "Council of Architecture registration", value: site.coaRegistration },
  sameAs: site.socials.filter((s) => s.url && s.person).map((s) => s.url),
};

const website = {
  "@type": "WebSite",
  "@id": `${site.url}/#website`,
  url: site.url,
  name: site.name,
  inLanguage: "en-IN",
  publisher: { "@id": `${site.url}/#business` },
};

const jsonLd = { "@context": "https://schema.org", "@graph": [business, founder, website] };

/** Google Tag Manager containers. Tags, Analytics and other tracking are set up in GTM itself.
    Both load on every page; remove an ID here once its container is no longer used. */
const GTM_IDS = ["GTM-KW5QH2W5", "GTM-WSH39VK6"];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      className={`${bodoni.variable} ${playfair.variable} ${cormorant.variable} ${lato.variable} ${spaceMono.variable} ${instrument.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Marks JS as available before first paint so scroll-reveal content is never hidden for no-JS visitors or crawlers. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body>
        {/* Google Tag Manager (for visitors without JavaScript) */}
        <noscript>
          {GTM_IDS.map((id) => (
            <iframe
              key={id}
              src={`https://www.googletagmanager.com/ns.html?id=${id}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          ))}
        </noscript>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
        {/* Hidden on /contact, which has its own slim footer (see Footer.module.css) */}
        <Footer />
        {/* Google Tag Manager: loads after the page is interactive, so it never slows the first paint */}
        <Script id="gtm" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());
dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
${JSON.stringify(GTM_IDS)}.forEach(function(id){var f=document.getElementsByTagName('script')[0],j=document.createElement('script');
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+id;f.parentNode.insertBefore(j,f);});`}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
