// Single source of truth for business details used across pages, metadata and JSON-LD.
// Update values here, not in components.

export const site = {
  name: "Studio.B Architects",
  shortName: "STUDIO.B",
  wordmark: "STUDIO.B ARCHITECTS",
  tagline: "From the first idea to the final space.",
  description:
    "Studio.B Architects is an architecture and interior design studio in Guwahati, Assam. One trusted team to plan, design and build homes, interiors, commercial and hospitality spaces across Northeast India.",
  // Set NEXT_PUBLIC_SITE_URL to the live domain before deploying (used for canonical URLs, sitemap and Open Graph).
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  email: "studio.barchitectsoffice@gmail.com",
  // All addresses shown under "Write to us" (the first one also receives the enquiry form).
  emails: ["studio.barchitectsoffice@gmail.com", "ar.bidisha.bhattacharya@gmail.com"],
  phones: [ "9892867047","9387492310"],
  address: {
    street: "Hno-3, Pankaj Nagar, Bye Lane 1, Adarsha Path, Bhetapara",
    city: "Guwahati",
    region: "Assam",
    postalCode: "781029",
    country: "IN",
  },
  // How the address is written on the site (the structured `address` above stays for Google).
  addressLines: ["Hno-3, Pankaj Nagar, Bye Lane 1, Adarsha Path,", "Bhetapara, 781029, Guwahati, Northeast"],
  mapsUrl: "https://maps.app.goo.gl/S5RdpujLwHF4DTsi8",
  // Hero address lines (reference layout shows a two-line address under the headline).
  heroAddress: ["BHETAPARA, GUWAHATI,", "781029 ASSAM, INDIA"],
  areaServed: "Northeast India",
  // Council of Architecture registration of the principal architect.
  coaRegistration: "CA/2016/77143",
  // Credentials strip (home page under the hero, and /about).
  stats: { projects: "50+", years: "11+" },
  // Social profiles: shown as brand icons in the Contact section and the footer, and listed for
  // Google in the page's structured data. Tracking parameters (?si=, ?lqvp=) are left off on purpose.
  // `person: true` marks the founder's own profile (not the studio's): it is labelled with her name
  // and linked to her in the structured data instead of to the business.
  socials: [
    { label: "Instagram", url: "https://www.instagram.com/studio.b_architects/" },
    { label: "YouTube", url: "https://www.youtube.com/@studio.barchitects" },
    { label: "Facebook", url: "https://www.facebook.com/profile.php?id=61560454535408" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/bidisha-bhattacharya-0a58306a/", person: true },
  ] as { label: SocialLabel; url: string; person?: boolean }[],
  founder: { name: "Bidisha Bhattacharya", jobTitle: "Founder & Principal Architect" },
};

export type SocialLabel = "Instagram" | "YouTube" | "Facebook" | "LinkedIn";

export const nav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/#services" },
  { label: "Projects", href: "/projects" },
  { label: "Cost Guide", href: "/#cost-guide" },
  { label: "Journal", href: "/blog" },
  { label: "About", href: "/about" },
];

/** Schema.org breadcrumb trail ([name, path] pairs from the home page down) for a page's JSON-LD. */
export const breadcrumbs = (trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: `${site.url}${path === "/" ? "" : path}`,
  })),
});

export const telHref = (p: string) => `tel:+91${p}`;

// WhatsApp + call helpers live in ./links (kept separate so client components import only what they need).
export { waHref, callHref, callNumber, whatsappNumber } from "./links";
