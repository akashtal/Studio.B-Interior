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
  email: "Studio.barchitectsoffice@gmail.com",
  phones: ["9387492310", "9892867047"],
  address: {
    street: "Hno-3, Pankaj Nagar, Bye Lane 1, Adarsha Path, Bhetapara",
    city: "Guwahati",
    region: "Assam",
    postalCode: "781029",
    country: "IN",
  },
  // Hero address lines (reference layout shows a two-line address under the headline).
  heroAddress: ["BHETAPARA, GUWAHATI,", "781029 ASSAM, INDIA"],
  areaServed: "Northeast India",
  // Add real profile URLs; icons with an empty url are still shown (as in the design) but not linked.
  socials: [
    { label: "Instagram", url: "https://www.instagram.com/studio.b_architects/" },
    { label: "YouTube", url: "" },
    { label: "Facebook", url: "" },
  ] as { label: "Instagram" | "YouTube" | "Facebook"; url: string }[],
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/#services" },
  { label: "Projects", href: "/projects" },
  { label: "Cost Guide", href: "/#cost-guide" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
];

export const telHref = (p: string) => `tel:+91${p}`;

// WhatsApp + call helpers live in ./links (kept separate so client components import only what they need).
export { waHref, callHref, callNumber, whatsappNumber } from "./links";
