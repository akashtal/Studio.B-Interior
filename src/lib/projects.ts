export type Category =
  | "Interiors"
  | "Residential"
  | "Commercial"
  | "Hospitality"
  | "Renovation"
  | "Landscape";

export const categories: Category[] = [
  "Interiors",
  "Residential",
  "Commercial",
  "Hospitality",
  "Renovation",
  "Landscape",
];

/** One photo in a project's gallery. `src` is a Cloudinary URL (or /images/... for built-in photos). */
export type ProjectImage = {
  src: string;
  width: number;
  height: number;
  alt?: string;
};

export type Project = {
  slug: string;
  title: string;
  category: Category;
  location: string;
  /** Cover photo: the card image and the first photo on the project's page. */
  image: string;
  width: number;
  height: number;
  alt: string;
  /** Shown in the home page "Explore Our Work" preview. */
  featured?: boolean;
  // Details for the project's own page (/projects/<slug>). All optional.
  /** About the project. Blank lines separate paragraphs. */
  description?: string;
  /** e.g. "2024" or "2023–2024" */
  year?: string;
  /** e.g. "3,200 sq ft" */
  area?: string;
  /** e.g. "Architecture, interiors and landscape" */
  scope?: string;
  /** More photos, shown under the cover on the project's page. */
  gallery?: ProjectImage[];
};

export const MAX_GALLERY = 24;

/** The project's description split into paragraphs. */
export function paragraphs(text: string | undefined) {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

// Starting projects. The live list is managed in the admin panel (/admin/projects) and saved to
// storage/projects.json; this list is only used until the first change is saved there.
export const seedProjects: Project[] = [
  {
    slug: "residence-guwahati-night",
    title: "Contemporary Residence",
    category: "Residential",
    location: "Guwahati, Assam",
    image: "/images/residential-night-guwahati.jpg",
    width: 1086,
    height: 1448,
    alt: "Three-storey contemporary residence in Guwahati lit at night",
    featured: true,
  },
  {
    slug: "bedroom-interior",
    title: "Bedroom Interior",
    category: "Interiors",
    location: "Guwahati, Assam",
    image: "/images/interior-bedroom-guwahati.jpg",
    width: 1086,
    height: 1448,
    alt: "Warm bedroom interior with timber panelling and full-height curtains",
    featured: true,
  },
  {
    slug: "commercial-building",
    title: "Commercial Building",
    category: "Commercial",
    location: "Guwahati, Assam",
    image: "/images/commercial-building-guwahati.jpg",
    width: 1353,
    height: 1163,
    alt: "Multi-storey commercial building with blue glass facade in Guwahati",
    featured: true,
  },
  {
    slug: "hospitality-house",
    title: "Hospitality Project",
    category: "Hospitality",
    location: "Guwahati, Assam",
    image: "/images/hospitality-house-guwahati.jpg",
    width: 388,
    height: 310,
    alt: "Three-storey building with timber pergola and lit balconies",
    featured: true,
  },
  {
    slug: "renovation-residence",
    title: "Residence Renovation",
    category: "Renovation",
    location: "Guwahati, Assam",
    image: "/images/renovation-residence-night.jpg",
    width: 1086,
    height: 1448,
    alt: "Renovated residence entrance with gate and pergola at night",
    featured: true,
  },
  {
    slug: "villa-landscape",
    title: "Villa & Landscape",
    category: "Landscape",
    location: "Guwahati, Assam",
    image: "/images/landscape-villa-guwahati.jpg",
    width: 1448,
    height: 1086,
    alt: "Classical villa with landscaped boundary and warm facade lighting",
    featured: true,
  },
  {
    slug: "apartment-building",
    title: "Apartment Building",
    category: "Residential",
    location: "Guwahati, Assam",
    image: "/images/residential-apartment-guwahati.jpg",
    width: 1600,
    height: 900,
    alt: "Modern apartment building with glass balconies among palm trees",
  },
  {
    slug: "residence-facade",
    title: "Residence Facade",
    category: "Residential",
    location: "Guwahati, Assam",
    image: "/images/interior-residence-facade.jpg",
    width: 1400,
    height: 941,
    alt: "Symmetrical residence facade with timber feature panels and lighting",
  },
];
