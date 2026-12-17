import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Cormorant_Garamond, Instrument_Sans, Lato, Playfair_Display, Space_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Footer from "@/components/Footer";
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
  robots: { index: true, follow: true },
  formatDetection: { telephone: true, email: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#f2ebdd",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${site.url}/#business`,
  name: site.name,
  description: site.description,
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
  areaServed: { "@type": "Place", name: site.areaServed },
  knowsAbout: [
    "Architecture",
    "Interior design",
    "Renovation and remodelling",
    "Building permission and approvals",
    "Landscape design",
    "Project consultation",
  ],
  // The studio's own profiles; the founder's personal LinkedIn belongs to her, below.
  sameAs: site.socials.filter((s) => s.url && !s.person).map((s) => s.url),
  founder: {
    "@type": "Person",
    name: site.founder.name,
    jobTitle: site.founder.jobTitle,
    sameAs: site.socials.filter((s) => s.url && s.person).map((s) => s.url),
  },
};

/** Google Tag Manager container. Tags, Analytics and other tracking are set up in GTM itself. */
const GTM_ID = "GTM-KW5QH2W5";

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
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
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
(function(d,s){var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;
j.src='https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';f.parentNode.insertBefore(j,f);})(document,'script');`}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
